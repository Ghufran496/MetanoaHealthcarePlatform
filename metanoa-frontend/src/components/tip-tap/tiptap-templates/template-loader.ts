// Template loader utility for TipTap editor
import soapNotesTemplate from './soap-notes/soap-notes-template.json';

// Template types
export type TemplateType = 'soap-notes' | 'assessment-report' | 'session-plan';

// Template registry
const templates = {
  'soap-notes': soapNotesTemplate,
  // Add more templates here as needed
  // 'assessment-report': assessmentReportTemplate,
  // 'session-plan': sessionPlanTemplate,
};

/**
 * Load a template by type and convert it to HTML
 * @param templateType - The type of template to load
 * @returns HTML string representation of the template
 */
export function loadTemplate(templateType: TemplateType): string {
  const template = templates[templateType];
  
  if (!template) {
    console.warn(`Template '${templateType}' not found`);
    return '<p></p>';
  }

  // Convert JSON template to HTML string
  return convertTemplateToHTML(template);
}

/**
 * Convert TipTap JSON template to HTML string
 * @param template - The TipTap JSON template
 * @returns HTML string
 */
function convertTemplateToHTML(template: any): string {
  if (!template.content) {
    return '<p></p>';
  }

  return processContent(template.content);
}

/**
 * Process template content recursively
 * @param content - Array of content nodes
 * @returns HTML string
 */
function processContent(content: any[]): string {
  return content.map(node => processNode(node)).join('');
}

/**
 * Process individual template node
 * @param node - Template node
 * @returns HTML string for the node
 */
function processNode(node: any): string {
  const { type, attrs, content } = node;

  switch (type) {
    case 'doc':
      return `<div>${processContent(content)}</div>`;
    
    case 'heading':
      const level = attrs?.level || 1;
      const textAlign = attrs?.textAlign ? ` style="text-align: ${attrs.textAlign}"` : '';
      return `<h${level}${textAlign}>${processContent(content)}</h${level}>`;
    
    case 'paragraph':
      const pTextAlign = attrs?.textAlign ? ` style="text-align: ${attrs.textAlign}"` : '';
      return `<p${pTextAlign}>${processContent(content)}</p>`;
    
    case 'text':
      let text = node.text || '';
      
      // Apply marks (formatting)
      if (node.marks) {
        node.marks.forEach((mark: any) => {
          switch (mark.type) {
            case 'bold':
              text = `<strong>${text}</strong>`;
              break;
            case 'italic':
              text = `<em>${text}</em>`;
              break;
            case 'underline':
              text = `<u>${text}</u>`;
              break;
            case 'strike':
              text = `<s>${text}</s>`;
              break;
            case 'code':
              text = `<code>${text}</code>`;
              break;
            case 'superscript':
              text = `<sup>${text}</sup>`;
              break;
            case 'subscript':
              text = `<sub>${text}</sub>`;
              break;
            case 'highlight':
              const color = mark.attrs?.color || 'yellow';
              text = `<mark style="background-color: ${color}">${text}</mark>`;
              break;
            case 'link':
              const href = mark.attrs?.href || '#';
              const target = mark.attrs?.target || '';
              const rel = mark.attrs?.rel || '';
              const linkAttrs = `href="${href}"${target ? ` target="${target}"` : ''}${rel ? ` rel="${rel}"` : ''}`;
              text = `<a ${linkAttrs}>${text}</a>`;
              break;
          }
        });
      }
      
      return text;
    
    case 'bulletList':
      return `<ul>${processContent(content)}</ul>`;
    
    case 'orderedList':
      return `<ol>${processContent(content)}</ol>`;
    
    case 'listItem':
      return `<li>${processContent(content)}</li>`;
    
    case 'blockquote':
      return `<blockquote>${processContent(content)}</blockquote>`;
    
    case 'codeBlock':
      const language = attrs?.language || '';
      const langAttr = language ? ` class="language-${language}"` : '';
      return `<pre><code${langAttr}>${processContent(content)}</code></pre>`;
    
    case 'horizontalRule':
      return '<hr>';
    
    case 'image':
      const src = attrs?.src || '';
      const alt = attrs?.alt || '';
      const title = attrs?.title || '';
      const imgAttrs = `src="${src}"${alt ? ` alt="${alt}"` : ''}${title ? ` title="${title}"` : ''}`;
      return `<img ${imgAttrs} />`;
    
    case 'taskList':
      return `<ul class="task-list">${processContent(content)}</ul>`;
    
    case 'taskItem':
      const checked = attrs?.checked || false;
      const checkedAttr = checked ? ' checked' : '';
      return `<li class="task-item"><input type="checkbox"${checkedAttr} disabled />${processContent(content)}</li>`;
    
    default:
      console.warn(`Unknown node type: ${type}`);
      return processContent(content);
  }
}

/**
 * Get available template types
 * @returns Array of available template types
 */
export function getAvailableTemplates(): TemplateType[] {
  return Object.keys(templates) as TemplateType[];
}

/**
 * Check if a template type exists
 * @param templateType - The template type to check
 * @returns True if template exists
 */
export function hasTemplate(templateType: TemplateType): boolean {
  return templateType in templates;
} 