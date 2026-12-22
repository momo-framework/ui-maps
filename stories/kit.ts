import type { Component } from 'vue'
import { components as ui } from '@momo-framework/ui/all'
import { components } from '../src/index.ts'

export const kit = { ...ui, ...components } as unknown as Record<string, Component>

export const docs = (component: string) => ({ docs: { description: { component } } })

export const note = (story: string) => ({ docs: { description: { story } } })
