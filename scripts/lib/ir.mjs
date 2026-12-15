/**
 * OpenAPI 3.1 Intermediate Representation (IR) builder for Pah Venture Messaging SDKs.
 * Zero external dependencies — parses any OpenAPI 3.1 JSON spec into normalized models,
 * resource groups, and strongly-typed operation descriptors across all target languages.
 */

export function toPascalCase(str) {
  return String(str)
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

export function toCamelCase(str) {
  const p = toPascalCase(str);
  return p ? p.charAt(0).toLowerCase() + p.slice(1) : '';
}

export function toSnakeCase(str) {
  return String(str)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

export function singularize(word) {
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (word.endsWith('ses')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/**
 * Operations that are multipart/presigned raw transport endpoints handled via
 * the high-level `media.uploadFile(...)` helper rather than JSON REST wrappers.
 */
const SKIP_GENERATED_OPERATIONS = new Set([
  'uploadMediaDirect',
  'uploadPreparedMediaDirect',
]);

/**
 * Operations that return raw binary bytes instead of JSON.
 */
const BINARY_RESPONSE_OPERATIONS = new Set(['downloadMedia']);

/**
 * Derives an ergonomic, concise method name within a resource namespace.
 * Example: tag="Lines", operationId="listLines" -> "list"
 *          tag="Webhooks", operationId="listWebhookEvents" -> "listEvents"
 *          tag="Messages", operationId="sendMessage" -> "send"
 */
export function deriveResourceMethodName(tagName, operationId) {
  const overrides = {
    // Lines
    listLines: 'list',
    getDeviceSyncState: 'getSyncState',
    configureConversationalAutomation: 'configureAutomation',
    setLineDeliveryMode: 'setDeliveryMode',
    // Messages
    sendMessage: 'send',
    markMessageRead: 'markRead',
    // Conversations
    listConversations: 'list',
    listConversationMessages: 'listMessages',
    searchMessages: 'searchMessages',
    // Contacts
    listContacts: 'list',
    upsertContact: 'upsert',
    // Media
    listMedia: 'list',
    uploadMediaFromUrl: 'uploadFromUrl',
    prepareMediaUpload: 'prepareUpload',
    finalizeMediaUpload: 'finalizeUpload',
    downloadMedia: 'download',
    getMediaSignedUrl: 'getSignedUrl',
    // Templates
    listTemplates: 'list',
    createTemplate: 'create',
    syncTemplates: 'sync',
    deleteTemplate: 'delete',
    // Drafts
    listReplyDrafts: 'list',
    createReplyDraft: 'create',
    approveReplyDraft: 'approve',
    rejectReplyDraft: 'reject',
    // Webhooks
    listWebhooks: 'list',
    createWebhook: 'create',
    listWebhookDeliveries: 'listDeliveries',
    listWebhookEvents: 'listEvents',
    deleteWebhook: 'delete',
    updateWebhook: 'update',
    rotateWebhookSecret: 'rotateSecret',
    testWebhook: 'test',
    // Onboarding
    createOnboardingLink: 'createLink',
    listSaasConnectSessions: 'listConnectSessions',
    createSaasConnectSession: 'createConnectSession',
    revokeSaasConnectSession: 'revokeConnectSession',
    // Support
    listSupportTickets: 'listTickets',
    createSupportTicket: 'createTicket',
    getSupportTicket: 'getTicket',
    closeSupportTicket: 'closeTicket',
    addSupportTicketComment: 'addComment',
    reopenSupportTicket: 'reopenTicket',
  };
  if (overrides[operationId]) return overrides[operationId];
  return toCamelCase(operationId);
}

/**
 * Normalize an OpenAPI JSON Schema node into a language-neutral TypeRef.
 * Lifts inline nested object schemas into named schemas in `extraSchemas`.
 */
function normalizeType(schema, hintName, extraSchemas) {
  if (!schema) return { kind: 'any' };
  if (schema.$ref) {
    const refName = schema.$ref.split('/').pop();
    if (refName === 'GenericObject') {
      return { kind: 'map', valueType: { kind: 'any' } };
    }
    return { kind: 'ref', name: refName };
  }
  if (schema.type === 'array') {
    const itemHint = singularize(hintName);
    return {
      kind: 'array',
      itemType: normalizeType(schema.items, itemHint, extraSchemas),
    };
  }
  if (schema.type === 'object') {
    if (schema.properties && Object.keys(schema.properties).length > 0) {
      const liftedName = toPascalCase(hintName);
      if (!extraSchemas.has(liftedName)) {
        extraSchemas.set(liftedName, buildSchemaModel(liftedName, schema, extraSchemas));
      }
      return { kind: 'ref', name: liftedName };
    }
    if (schema.additionalProperties) {
      const valSchema =
        typeof schema.additionalProperties === 'object' ? schema.additionalProperties : null;
      return {
        kind: 'map',
        valueType: valSchema ? normalizeType(valSchema, hintName + 'Value', extraSchemas) : { kind: 'any' },
      };
    }
    return { kind: 'map', valueType: { kind: 'any' } };
  }
  if (schema.type === 'string') {
    return {
      kind: 'string',
      enum: Array.isArray(schema.enum) ? schema.enum : undefined,
      format: schema.format,
    };
  }
  if (schema.type === 'integer') {
    return {
      kind: 'integer',
      enum: Array.isArray(schema.enum) ? schema.enum : undefined,
    };
  }
  if (schema.type === 'number') {
    return { kind: 'number' };
  }
  if (schema.type === 'boolean') {
    return { kind: 'boolean' };
  }
  return { kind: 'any' };
}

function buildSchemaModel(name, schema, extraSchemas) {
  const requiredSet = new Set(Array.isArray(schema.required) ? schema.required : []);
  const properties = [];
  for (const [propName, propSchema] of Object.entries(schema.properties || {})) {
    properties.push({
      name: propName,
      camelName: toCamelCase(propName),
      pascalName: toPascalCase(propName),
      snakeName: toSnakeCase(propName),
      required: requiredSet.has(propName),
      description: propSchema.description || '',
      type: normalizeType(propSchema, `${name}_${propName}`, extraSchemas),
    });
  }
  return {
    name,
    description: schema.description || '',
    properties,
  };
}

export function buildIR(spec) {
  const rawSchemas = spec.components?.schemas || {};
  const modelsMap = new Map();
  const extraSchemas = new Map();

  for (const [name, schema] of Object.entries(rawSchemas)) {
    if (name === 'GenericObject') continue;
    if (schema.type === 'object' && schema.properties) {
      modelsMap.set(name, buildSchemaModel(name, schema, extraSchemas));
    }
  }
  for (const [name, model] of extraSchemas.entries()) {
    if (!modelsMap.has(name)) {
      modelsMap.set(name, model);
    }
  }

  const tagOrder = (spec.tags || []).map((t) => t.name);
  const tagDescriptions = new Map((spec.tags || []).map((t) => [t.name, t.description || '']));
  const resourceMap = new Map();

  for (const tag of tagOrder) {
    resourceMap.set(tag, {
      tag,
      propName: toCamelCase(tag),
      pascalName: toPascalCase(tag),
      snakeName: toSnakeCase(tag),
      description: tagDescriptions.get(tag) || '',
      operations: [],
    });
  }

  const httpMethods = ['get', 'post', 'put', 'patch', 'delete'];
  for (const [rawPath, pathItem] of Object.entries(spec.paths || {})) {
    for (const method of httpMethods) {
      const op = pathItem?.[method];
      if (!op || !op.operationId) continue;
      if (SKIP_GENERATED_OPERATIONS.has(op.operationId)) continue;

      const tag = (op.tags && op.tags[0]) || 'Workspace';
      if (!resourceMap.has(tag)) {
        resourceMap.set(tag, {
          tag,
          propName: toCamelCase(tag),
          pascalName: toPascalCase(tag),
          snakeName: toSnakeCase(tag),
          description: '',
          operations: [],
        });
      }

      const pathParams = [];
      const queryParams = [];
      for (const p of op.parameters || []) {
        const paramDesc = {
          name: p.name,
          camelName: toCamelCase(p.name),
          pascalName: toPascalCase(p.name),
          snakeName: toSnakeCase(p.name),
          required: Boolean(p.required),
          description: p.description || '',
          type: normalizeType(p.schema, `${op.operationId}_${p.name}`, extraSchemas),
        };
        if (p.in === 'path') pathParams.push(paramDesc);
        else if (p.in === 'query') queryParams.push(paramDesc);
      }

      const reqJsonSchema = op.requestBody?.content?.['application/json']?.schema;
      const bodyType = reqJsonSchema
        ? normalizeType(reqJsonSchema, `${op.operationId}Request`, extraSchemas)
        : null;
      const bodyRequired = Boolean(op.requestBody?.required);

      const okCode = Object.keys(op.responses || {}).find((c) => c.startsWith('2')) || '200';
      const resJsonSchema = op.responses?.[okCode]?.content?.['application/json']?.schema;
      const isBinaryResponse = BINARY_RESPONSE_OPERATIONS.has(op.operationId);
      const responseType = isBinaryResponse
        ? { kind: 'binary' }
        : resJsonSchema
          ? normalizeType(resJsonSchema, `${op.operationId}Response`, extraSchemas)
          : { kind: 'map', valueType: { kind: 'any' } };

      const methodCamel = deriveResourceMethodName(tag, op.operationId);

      resourceMap.get(tag).operations.push({
        operationId: op.operationId,
        methodCamel,
        methodPascal: toPascalCase(methodCamel),
        methodSnake: toSnakeCase(methodCamel),
        httpMethod: method.toUpperCase(),
        path: rawPath,
        summary: op.summary || '',
        pathParams,
        queryParams,
        hasBody: Boolean(bodyType),
        bodyType,
        bodyRequired,
        responseType,
        isBinaryResponse,
        isPublic: Array.isArray(op.security) && op.security.length === 0,
      });
    }
  }

  for (const [name, model] of extraSchemas.entries()) {
    if (!modelsMap.has(name)) {
      modelsMap.set(name, model);
    }
  }

  return {
    title: spec.info?.title || 'Pah Venture Messaging API',
    version: spec.info?.version || '0.1.0',
    description: spec.info?.description || '',
    baseUrl: spec.servers?.[0]?.url || 'https://messaging.pahventure.com',
    models: Array.from(modelsMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
    resources: Array.from(resourceMap.values()).filter((r) => r.operations.length > 0),
  };
}
