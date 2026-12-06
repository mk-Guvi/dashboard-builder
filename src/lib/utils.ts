"use client"
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffect, useState } from "react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const preventDragBounce = (evt: React.DragEvent) => {
  evt.preventDefault();
};

export const replaceSpecialCharacters = (
  value: string,
  allowedString?: string
) => {
  return value
    .replace(new RegExp(`[^a-z0-9_\\s${allowedString || ""}]`, "gi"), "")
    .replace(/\s/g, "_")
    .toLowerCase();
};

// generic debounce fn for delayed effect of changes | useful scenario: onSearch
export function useDebounce(value: any, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [delay, value]);

  return debouncedValue;
}

// Utility function to listen for changes | useful scenario: autoSave
export function useChangeListener(delay: number) {
  const [changeIncrementor, setChangeIncrementor] = useState(0);
  const changeWatcher = useDebounce(changeIncrementor, delay);
  const recordChanges = () =>
    setChangeIncrementor((prevState) => prevState + 1);
  return [changeWatcher, recordChanges];
}


type makeIdPropsType = {
  prefixText?: string;
  onlyNumber?: boolean;
  onlySmallerCase?: boolean;
  length?: number;
};

export function makeId(props: makeIdPropsType) {
  const { prefixText, onlyNumber, length = 10, onlySmallerCase } = props;
  var text = prefixText ? `${prefixText}` : '';
  var possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  if (onlySmallerCase) {
    possible = 'abcdefghijklmnopqrstuvwxyz';
  }
  if (onlyNumber) possible = '1234567890';
  for (var i = 0; i < length; i++) text += possible.charAt(Math.floor(Math.random() * possible.length));
  return text;
}


