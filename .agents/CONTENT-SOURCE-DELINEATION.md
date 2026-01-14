# Content Source Delineation Proposal

## Background: Trace Feedback Analysis

**Trace ID**: `4e80b2a7-507f-437c-8946-e55f63165a4f`

**Issue Identified**: The AI incorrectly recommended Dev Interrupted content when the user was specifically asking for help updating **LinearB blog** articles.

**Feedback Summary**:
- The original prompt was asking for help updating the **LinearB blog**, not the Dev Interrupted newsletter
- The only content we update on the Dev Interrupted newsletter are **LinearB ads**
- Otherwise, all other responses were exceptional

---

## Understanding the Content Sources

### Primary Source: LinearB Blog
- **Purpose**: Main content platform for LinearB thought leadership
- **Content Type**: Articles on engineering productivity, AI, metrics, frameworks
- **Update Pattern**: Regular content creation and updates
- **Priority**: HIGH - This is what we're trying to cultivate

### Secondary Source: Dev Interrupted (DI)
- **Purpose**: Newsletter/publication
- **Content Type**: LinearB ads only (not editorial content)
- **Update Pattern**: Only LinearB ads are updated
- **Priority**: LOW for content recommendations, except for ad placement

---

## Proposed Solution: Source-Aware Content Recommendations

### 1. Source Context Detection

Add logic to detect which source the user is asking about based on explicit mentions:

```typescript
interface ContentSourceContext {
  explicitSource: 'linearb-blog' | 'dev-interrupted' | 'unknown';
  inferredIntent: 'create' | 'update' | 'analyze' | 'reference';
  confidence: number;
}

function detectSourceContext(query: string): ContentSourceContext {
  const lowerQuery = query.toLowerCase();

  // Explicit source detection
  if (lowerQuery.includes('linearb blog') || lowerQuery.includes('linearb article')) {
    return { explicitSource: 'linearb-blog', inferredIntent: 'update', confidence: 0.95 };
  }

  if (lowerQuery.includes('dev interrupted') || lowerQuery.includes('di newsletter')) {
    return { explicitSource: 'dev-interrupted', inferredIntent: 'reference', confidence: 0.95 };
  }

  // Default to LinearB blog for content creation/update queries
  if (lowerQuery.includes('blog') || lowerQuery.includes('article') || lowerQuery.includes('content')) {
    return { explicitSource: 'linearb-blog', inferredIntent: 'update', confidence: 0.8 };
  }

  return { explicitSource: 'unknown', inferredIntent: 'analyze', confidence: 0.5 };
}
```

### 2. Source Prioritization Rules

**Rule 1: Explicit Source Wins**
- If the user explicitly mentions a source, ONLY recommend that source
- Never suggest alternative sources when explicit intent is clear

**Rule 2: LinearB Blog is Default for Content Work**
- For content creation, updates, or editorial work → Default to LinearB blog
- Dev Interrupted should NOT be suggested for content updates

**Rule 3: Dev Interrupted Context Limitations**
- Dev Interrupted should ONLY be suggested for:
  - Ad placement/updates
  - Cross-promotion opportunities
  - Newsletter distribution questions
- Never suggest DI for: Article writing, content updates, editorial work

### 3. System Prompt Enhancement

Add source-awareness to the system prompt:

```typescript
const CONTENT_SOURCE_GUIDELINES = `
## Content Source Guidelines

When helping with content-related requests, follow these rules:

### LinearB Blog (Primary Content Platform)
- This is our main content publication platform
- Use for: Article creation, updates, thought leadership, product content
- DEFAULT source for any "blog", "article", or "content" requests

### Dev Interrupted (Newsletter)
- This is a newsletter publication
- LinearB's role: Only LinearB ADS are updated on Dev Interrupted
- DO NOT suggest Dev Interrupted for:
  - Content writing or updates
  - Article creation
  - Editorial work
- ONLY suggest Dev Interrupted for:
  - Ad placement questions
  - Newsletter distribution queries

### Source Selection Rules
1. If user explicitly mentions "LinearB blog" → ONLY work with LinearB blog
2. If user asks to "update articles" without specifying → Assume LinearB blog
3. Never recommend Dev Interrupted for content creation/updates
4. When in doubt about source → Ask for clarification
`;
```

### 4. Response Validation

Add post-processing validation to catch incorrect source recommendations:

```typescript
interface ResponseValidation {
  suggestedSource: string;
  requestedSource: string;
  isValid: boolean;
  reason?: string;
}

function validateSourceRecommendation(
  query: string,
  response: string
): ResponseValidation {
  const context = detectSourceContext(query);

  // Check if response mentions Dev Interrupted when user asked about LinearB blog
  if (context.explicitSource === 'linearb-blog' &&
      response.toLowerCase().includes('dev interrupted')) {
    return {
      suggestedSource: 'dev-interrupted',
      requestedSource: 'linearb-blog',
      isValid: false,
      reason: 'Response suggests Dev Interrupted when user explicitly asked about LinearB blog'
    };
  }

  return { suggestedSource: context.explicitSource, requestedSource: context.explicitSource, isValid: true };
}
```

---

## Implementation Plan

### Phase 1: Prompt Engineering (Immediate)
- [ ] Update system prompt with source guidelines
- [ ] Add explicit rules about Dev Interrupted limitations
- [ ] Include examples of correct source selection

### Phase 2: Context Detection (Short-term)
- [ ] Implement `detectSourceContext()` function
- [ ] Add source context to query processing pipeline
- [ ] Pass source context to AI with each request

### Phase 3: Response Validation (Medium-term)
- [ ] Implement response validation
- [ ] Log instances of incorrect source recommendations
- [ ] Create feedback loop for continuous improvement

### Phase 4: Source Configuration (Future)
- [ ] Create configuration file for content sources
- [ ] Define source-specific rules and limitations
- [ ] Enable admin control over source priorities

---

## Configuration Structure

```typescript
// content_sources.ts
export interface ContentSource {
  id: string;
  name: string;
  priority: 'high' | 'medium' | 'low';
  allowedActions: string[];
  disallowedActions: string[];
  keywords: string[];
}

export const CONTENT_SOURCES: ContentSource[] = [
  {
    id: 'linearb-blog',
    name: 'LinearB Blog',
    priority: 'high',
    allowedActions: ['create', 'update', 'analyze', 'optimize', 'reference'],
    disallowedActions: [],
    keywords: ['linearb blog', 'linearb article', 'blog post', 'article']
  },
  {
    id: 'dev-interrupted',
    name: 'Dev Interrupted',
    priority: 'low',
    allowedActions: ['ad-placement', 'distribution', 'cross-promote'],
    disallowedActions: ['create', 'update', 'edit', 'write'],
    keywords: ['dev interrupted', 'di newsletter', 'newsletter']
  }
];
```

---

## Trace Feedback Integration

### How to Apply This Feedback

1. **Update prompts.ts**: Add the content source guidelines to the system prompt
2. **Add source detection**: Implement context detection before processing queries
3. **Validate responses**: Add post-processing to catch incorrect recommendations
4. **Log violations**: Track when the AI suggests incorrect sources for improvement

### Expected Outcome

After implementing these changes:
- Queries about "LinearB blog" will ONLY get LinearB blog recommendations
- Dev Interrupted will NOT be suggested for content creation/updates
- Source context will be preserved throughout the conversation
- Clear delineation between content platforms and their purposes

---

## Key Takeaways

| Source | When to Recommend | When NOT to Recommend |
|--------|------------------|----------------------|
| **LinearB Blog** | Content creation, updates, articles, thought leadership | Never (always appropriate for content) |
| **Dev Interrupted** | Ad placement, newsletter distribution | Content creation, article updates, editorial work |

**Golden Rule**: When a user asks about updating content and mentions LinearB blog, NEVER suggest Dev Interrupted as an alternative. LinearB is what we're trying to cultivate.
