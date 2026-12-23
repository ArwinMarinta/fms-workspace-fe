"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface SelectDropdownProps {
  label?: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

export default function SelectDropdown({
  label,
  value,
  options,
  placeholder = "Select option",
  icon,
  disabled = false,
  className = "",
  onChange,
}: SelectDropdownProps) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedOption = options.find((option) => option.value === value);
  const selectedIcon = selectedOption?.icon ?? icon;

  // Close Dropdown When Clicking Outside
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);

    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [open]);

  // Open Dropdown
  const handleOpen = () => {
    if (disabled) return;

    const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
    const firstIndex = options.findIndex((option) => !option.disabled);

    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstIndex);
    setOpen(true);
  };

  // Select Option
  const handleSelect = (option: SelectOption) => {
    if (disabled || option.disabled) return;

    onChange(option.value);
    setOpen(false);
  };

  // Keyboard Navigation
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (!open) {
        handleOpen();
        return;
      }

      const option = options[activeIndex];

      if (option) handleSelect(option);

      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;

    event.preventDefault();

    if (!open) {
      handleOpen();
      return;
    }

    const enabledIndexes = options
      .map((option, index) => option.disabled ? -1 : index)
      .filter((index) => index >= 0);

    if (!enabledIndexes.length) return;

    if (event.key === "Home") {
      setActiveIndex(enabledIndexes[0]);
      return;
    }

    if (event.key === "End") {
      setActiveIndex(enabledIndexes[enabledIndexes.length - 1]);
      return;
    }

    const currentIndex = enabledIndexes.indexOf(activeIndex);

    const nextIndex = event.key === "ArrowDown"
      ? (currentIndex + 1) % enabledIndexes.length
      : (currentIndex <= 0 ? enabledIndexes.length - 1 : currentIndex - 1);

    setActiveIndex(enabledIndexes[nextIndex]);
  };

  // Keep Active Option Visible
  useEffect(() => {
    if (!open || activeIndex < 0) return;

    document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({
      block: "nearest",
    });
  }, [open, activeIndex, id]);

  return (
    <div ref={containerRef} className={`relative min-w-0 ${className}`}>

      {/* Label */}
      {label && (
        <label htmlFor={id} className="mb-2 block text-xs font-medium text-slate-600">
          {label}
        </label>
      )}

      {/* Trigger */}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open && !disabled}
        aria-controls={`${id}-options`}
        aria-label={label ?? placeholder}
        aria-activedescendant={open && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => open ? setOpen(false) : handleOpen()}
        onKeyDown={handleKeyDown}
        className={`flex h-11 w-full items-center gap-3 rounded-lg border bg-white px-3 text-left text-sm outline-none transition-all disabled:cursor-not-allowed disabled:opacity-50 ${open
            ? "border-[#C7091C] ring-2 ring-red-100"
            : "border-slate-200 hover:border-slate-300"
          }`}
      >
        {selectedIcon && (
          <span className="shrink-0 text-slate-500">
            {selectedIcon}
          </span>
        )}

        <span className={`min-w-0 flex-1 truncate ${selectedOption ? "font-medium text-slate-700" : "text-slate-400"}`}>
          {selectedOption?.label ?? placeholder}
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180 text-[#C7091C]" : ""}`}
        />
      </button>

      {/* Dropdown */}
      {open && !disabled && (
        <div
          id={`${id}-options`}
          role="listbox"
          aria-label={label ?? placeholder}
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 min-w-[200px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.12)]"
        >
          {options.length === 0 && (
            <p className="px-3 py-4 text-center text-xs text-slate-400">
              No options available
            </p>
          )}

          {options.map((option, index) => {
            const isSelected = value === option.value;
            const isActive = activeIndex === index;

            return (
              <div
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled}
                onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelect(option)}
                className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${isSelected
                    ? "bg-red-50 text-[#C7091C]"
                    : isActive
                      ? "bg-slate-100 text-slate-700"
                      : "text-slate-700"
                  } ${option.disabled ? "cursor-not-allowed opacity-40" : ""}`}
              >
                {/* Option Icon */}
                {option.icon && (
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isSelected ? "bg-red-100 text-[#C7091C]" : "bg-slate-100 text-slate-500"
                    }`}>
                    {option.icon}
                  </div>
                )}

                {/* Option Information */}
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${isSelected ? "font-semibold" : "font-medium"}`}>
                    {option.label}
                  </p>

                  {option.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                      {option.description}
                    </p>
                  )}
                </div>

                {/* Selected Indicator */}
                {isSelected && (
                  <Check size={17} strokeWidth={2.5} className="shrink-0 text-[#C7091C]" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}