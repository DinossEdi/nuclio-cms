import { ModuleLoader } from '../ModuleLoader'
import { ModuleManifest } from '../types'

describe('ModuleLoader', () => {
  let loader: ModuleLoader

  beforeEach(() => {
    loader = new ModuleLoader()
  })

  describe('validateDependencies', () => {
    const mockManifest = {
      name: 'test-module',
      version: '1.0.0',
      description: 'Test module description',
      author: 'Test Author',
      license: 'MIT',
      main: 'dist/index.js',
      nucleo: {
        requires: ['@nucleocms/core', '@nucleocms/auth'],
        provides: [],
        routes: []
      }
    } as unknown as ModuleManifest

    it('should pass validation when all dependencies are installed', () => {
      const installed = ['@nucleocms/core', '@nucleocms/auth', '@nucleocms/another-package']
      expect(() => {
        loader.validateDependencies(mockManifest, installed)
      }).not.toThrow()
    })

    it('should throw an error when a dependency is missing', () => {
      const installed = ['@nucleocms/core']
      expect(() => {
        loader.validateDependencies(mockManifest, installed)
      }).toThrow('Missing dependency: @nucleocms/auth')
    })
  })
})
