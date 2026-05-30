"use client";

import type { CanvasComponent } from "@/types";

interface Props { component: CanvasComponent }

export function ComponentRenderer({ component }: Props) {
  const { type, props } = component;

  switch (type) {
    case "button":
      return (
        <button
          className={`w-full rounded px-4 py-2 text-sm font-medium transition-colors ${
            props.variant === "secondary"
              ? "border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50"
              : "bg-brand-600 text-white hover:bg-brand-800"
          }`}
          style={{ borderRadius: props.borderRadius, fontSize: props.fontSize, backgroundColor: props.bgColor }}
        >
          {props.label ?? "Button"}
        </button>
      );

    case "input":
      return (
        <input
          type="text"
          placeholder={props.placeholder ?? "Enter text..."}
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-brand-600"
          readOnly
        />
      );

    case "text":
      return (
        <p
          className="text-sm text-neutral-700"
          style={{ color: props.color, fontSize: props.fontSize, fontWeight: props.fontWeight, textAlign: props.align as never }}
        >
          {props.text ?? "Text block"}
        </p>
      );

    case "heading":
      return (
        <h2
          className="text-xl font-bold text-neutral-900"
          style={{ color: props.color, fontSize: props.fontSize }}
        >
          {props.text ?? "Heading"}
        </h2>
      );

    case "card":
      return (
        <div
          className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
          style={{ borderRadius: props.borderRadius, backgroundColor: props.bgColor }}
        >
          <h3 className="mb-1 text-sm font-medium text-neutral-900">{props.label ?? "Card title"}</h3>
          <p className="text-xs text-neutral-500">{props.text ?? "Card description"}</p>
        </div>
      );

    case "image":
      return (
        <div className="flex h-full w-full items-center justify-center rounded-lg bg-neutral-100">
          {props.src
            ? <img src={props.src} alt={props.alt ?? ""} className="h-full w-full rounded-lg object-cover" />
            : <span className="text-xs text-neutral-400">Image placeholder</span>
          }
        </div>
      );

    case "divider":
      return <hr className="border-neutral-200" />;

    case "navbar":
      return (
        <nav className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3">
          <span className="text-sm font-semibold text-neutral-900">{props.label ?? "App Name"}</span>
          <div className="flex gap-3 text-xs text-neutral-500">
            <span>Home</span><span>About</span><span>Contact</span>
          </div>
        </nav>
      );

    default:
      return (
        <div className="flex h-full w-full items-center justify-center rounded border border-dashed border-neutral-300 bg-neutral-50">
          <span className="text-xs text-neutral-400 capitalize">{type}</span>
        </div>
      );
  }
}
