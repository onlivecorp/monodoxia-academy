/**
 * Modular SEO Architecture - Module Registry
 * Allows adding or removing SEO modules without touching existing core code
 */

class SEOModuleRegistry {
  constructor() {
    this.modules = new Map();
  }

  /**
   * Register a new SEO module
   * @param {Object} moduleDef
   * @param {string} moduleDef.id - Unique module identifier
   * @param {string} moduleDef.title - Display name
   * @param {string} moduleDef.icon - Material Symbols icon name
   * @param {string} moduleDef.description - Short description
   * @param {number} moduleDef.order - Sort order
   * @param {React.ComponentType} moduleDef.component - Module view component
   * @param {string} [moduleDef.permission] - Required permission (e.g. 'seo.manage')
   */
  register(moduleDef) {
    if (!moduleDef || !moduleDef.id) {
      console.warn('Invalid SEO module registration', moduleDef);
      return;
    }
    this.modules.set(moduleDef.id, {
      order: 10,
      ...moduleDef
    });
  }

  get(id) {
    return this.modules.get(id);
  }

  getAll() {
    return Array.from(this.modules.values()).sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  unregister(id) {
    this.modules.delete(id);
  }
}

export const seoRegistry = new SEOModuleRegistry();
