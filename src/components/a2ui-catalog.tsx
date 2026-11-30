import { useId } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { LoaderCircle } from 'lucide-react'
import { createComponentImplementation } from '@a2ui/react'
import { Catalog } from '@a2ui/web_core'
import {
  BASIC_CATALOG_DOCUMENT_OPTIONS,
  BASIC_FUNCTIONS,
  ButtonApi,
  ColumnApi,
  TextApi,
  TextFieldApi,
} from '@a2ui/web_core/catalogs/basic/v1/component-apis'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'

const Column = createComponentImplementation(ColumnApi, ({ props, buildChild }) => (
  <div className="a2ui-column">
    {props.children?.map((child) =>
      typeof child === 'string' ? buildChild(child) : buildChild(child.id, child.basePath),
    )}
  </div>
))

export const approvingLabel = '审批中…'

const Text = createComponentImplementation(TextApi, function Text({ props, context }) {
  const reducedMotion = useReducedMotion()
  if (context.componentModel.id === 'status') {
    return (
      <span className="a2ui-text inline-flex items-center gap-2" role="status">
        {props.text === approvingLabel && (
          <LoaderCircle
            className="size-4 text-accent-foreground motion-safe:animate-spin"
            aria-hidden="true"
          />
        )}
        {props.text}
      </span>
    )
  }
  if (props.variant !== 'caption') return <span className="a2ui-text">{props.text}</span>

  return (
    <span className="a2ui-caption" role="status">
      <motion.span
        key={props.text}
        initial={reducedMotion ? false : { opacity: 0.55, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {props.text}
      </motion.span>
    </span>
  )
})

const ActionButton = createComponentImplementation(
  ButtonApi,
  ({ props, buildChild, accessibilityRef }) => (
    <Button
      ref={accessibilityRef}
      className="w-fit"
      size="sm"
      variant={
        props.variant === 'borderless' ? 'link' : props.variant === 'primary' ? 'default' : 'outline'
      }
      disabled={props.isValid === false}
      onClick={() => void props.action?.()}
    >
      {buildChild(props.child)}
    </Button>
  ),
)

const TextField = createComponentImplementation(
  TextFieldApi,
  function TextField({ props, accessibilityRef, validationErrorsRef }) {
    const id = useId()
    const field = {
      id,
      value: props.value ?? '',
      placeholder: props.placeholder,
      'aria-invalid': props.isValid === false || undefined,
    }
    return (
      <div className="a2ui-field">
        <Label htmlFor={id}>{props.label}</Label>
        {props.variant === 'longText' ? (
          <Textarea
            {...field}
            ref={accessibilityRef}
            onChange={(event) => props.setValue(event.target.value)}
          />
        ) : (
          <Input
            {...field}
            ref={accessibilityRef}
            type={
              props.variant === 'obscured' ? 'password' : props.variant === 'number' ? 'number' : 'text'
            }
            onValueChange={props.setValue}
          />
        )}
        {props.validationErrors?.length ? (
          <p className="text-destructive" ref={validationErrorsRef}>
            {props.validationErrors.join('；')}
          </p>
        ) : null}
      </div>
    )
  },
)

export const travelCatalog = new Catalog(
  'https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json',
  '1.0',
  [Text, Column, ActionButton, TextField],
  BASIC_FUNCTIONS,
  BASIC_CATALOG_DOCUMENT_OPTIONS,
)
