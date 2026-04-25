
import React, { forwardRef } from 'react';
import { CircuitComponent } from '@ziroeda/shared';
import { COMPONENT_REGISTRY } from '../config/ComponentRegistry';

interface Props {
  component: CircuitComponent;
  interactive?: boolean;
}

const ComponentRenderer = forwardRef<HTMLElement, Props>(({ component, interactive }, ref) => {
  const { type, attributes, label } = component;

  // Attribute mapping fixes
  const mappedAttributes: Record<string, any> = { ...attributes };

  // Ensure critical attributes are present for rendering
  if (type === 'wokwi-neopixel' && !mappedAttributes.pixels) {
    mappedAttributes.pixels = "1";
  }

  const commonProps = {
    ...mappedAttributes,
    title: label || component.id,
    id: component.id,

    // Pass undefined instead of false to ensure the attribute is removed from DOM when false.
    // This allows LitElement to correctly interpret the default 'false' state.
    interactive: interactive || undefined,

    // Allow the Wokwi element to define its own dimensions
    style: { display: 'block' }
  };

  // Check if the component is in our registry (which ensures the custom element is defined)
  const registryEntry = COMPONENT_REGISTRY[type];

  // Dynamically render the component to bypass JSX.IntrinsicElements strict typing
  if (type.startsWith('wokwi-') || registryEntry) {
    const Element = type as any;
    return <Element {...commonProps} ref={ref} />;
  }

  return (
    <div ref={ref as any} className="w-24 h-24 bg-red-500 flex items-center justify-center text-xs text-white border border-red-400 p-2 text-center break-words">
      {type.replace(/^wokwi-/, '')}
    </div>
  );
});

ComponentRenderer.displayName = 'ComponentRenderer';

export default ComponentRenderer;
