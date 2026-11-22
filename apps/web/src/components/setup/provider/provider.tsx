'use client'

import * as React from 'react'

import { LinkProvider } from '@/lib/use-link/use-link'
import {
  ColorModeProvider,
  type ColorModeProviderProps,
} from '@/components/setup/color-mode/color-mode'
import { ChakraProvider } from '@chakra-ui/react'
import { system } from '@/theme/system'
import { EmotionRegistry } from './emotion-registry'

export interface ProviderProps extends Omit<
  ColorModeProviderProps,
  'children'
> {
  children: React.ReactNode
  linkComponent?: React.ElementType
}

export function Provider(props: ProviderProps) {
  const { children, linkComponent, ...colorModeProps } = props

  return (
    <EmotionRegistry>
      <ChakraProvider value={system}>
        <LinkProvider component={linkComponent}>
          <ColorModeProvider {...colorModeProps}>{children}</ColorModeProvider>
        </LinkProvider>
      </ChakraProvider>
    </EmotionRegistry>
  )
}
