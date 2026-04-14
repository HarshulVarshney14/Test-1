import { useState, useMemo, useCallback, useEffect, useRef } from "react";

const STORAGE_KEY = "rectify-settings-tab";

export const useSettingsTabs = (
  isWhatsApp: boolean,
  connectedApps: string[],
  shouldShowApp: (app: string) => boolean,
  externalIndex?: number
) => {
  const TAB_INDEX = useMemo(() => {
    const showWA =
      shouldShowApp("whatsApp") && connectedApps.includes("whatsApp");
    return {
      ACCOUNT: 0,
      AI_PICKER: 1,
      PERMISSIONS: 2,
      CHAT_PREFERENCES: showWA ? 3 : -1,
      FEATURES: showWA ? 4 : 3,
      USER_PERSONAS: showWA ? 5 : 4,
      SUBSCRIPTION: showWA ? 6 : 5,
      ABOUTUS: showWA ? 7 : 6,
      ADVANCED_SETTINGS: showWA ? 8 : 7,
    } as const;
  }, [connectedApps, shouldShowApp]);

  // Compute valid indices once
  const validIndices: number[] = useMemo(
    () => (Object.values(TAB_INDEX) as number[]).filter((i) => i >= 0),
    [TAB_INDEX]
  );

  const getValidatedIndex = useCallback(
    (idx: number | undefined | null): number => {
      if (idx === undefined || idx === null || isNaN(idx)) return 0;
      return validIndices.includes(idx) ? idx : 0;
    },
    [validIndices]
  );

  // Initialize value: prefer externalIndex, then localStorage, then 0
  const [value, setValue] = useState(() => {
    // Compute valid indices inline (can't reference useMemo from initializer)
    const showWA =
      shouldShowApp("whatsApp") && connectedApps.includes("whatsApp");
    const maxValid = showWA ? 7 : 6;

    const validate = (idx: number) =>
      !isNaN(idx) && idx >= 0 && idx <= maxValid ? idx : 0;

    // If the parent explicitly sets an external index, use that first
    if (externalIndex !== undefined && externalIndex !== null) {
      return validate(externalIndex);
    }
    // Otherwise try localStorage
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      return validate(parseInt(saved, 10));
    }
    return 0;
  });

  // Watch for externalIndex changes after mount
  const prevExternalIndex = useRef(externalIndex);
  useEffect(() => {
    if (
      externalIndex !== undefined &&
      externalIndex !== prevExternalIndex.current
    ) {
      const validated = getValidatedIndex(externalIndex);
      setValue(validated);
      localStorage.setItem(STORAGE_KEY, validated.toString());
    }
    prevExternalIndex.current = externalIndex;
  }, [externalIndex, getValidatedIndex]);

  // Validate if current value becomes invalid (e.g., WhatsApp disconnected)
  useEffect(() => {
    if (!validIndices.includes(value)) {
      setValue(0);
      localStorage.setItem(STORAGE_KEY, "0");
    }
  }, [validIndices, value]);

  const handleChange = useCallback((_event: any, newValue: number) => {
    setValue(newValue);
    localStorage.setItem(STORAGE_KEY, newValue.toString());
  }, []);

  const getTabIndex = useCallback(
    (tab: keyof typeof TAB_INDEX) => {
      return TAB_INDEX[tab];
    },
    [TAB_INDEX]
  );

  const a11yProps = useCallback((index: number) => {
    return {
      id: `vertical-tab-${index}`,
      "aria-controls": `vertical-tabpanel-${index}`,
    };
  }, []);

  const setAndPersistValue = useCallback((val: number) => {
    setValue(val);
    localStorage.setItem(STORAGE_KEY, val.toString());
  }, []);

  return {
    value,
    setValue: setAndPersistValue,
    TAB_INDEX,
    handleChange,
    getTabIndex,
    a11yProps,
  };
};
