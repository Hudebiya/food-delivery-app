import { useEffect, useState } from "react";
import foodItems from "../data/foodItems";

const MENU_STORAGE_KEY = "foodMenu";
const MENU_UPDATED_EVENT = "food-menu:updated";

export function getMenuItems() {
  const savedMenu = localStorage.getItem(MENU_STORAGE_KEY);
  if (savedMenu === null) return foodItems.map((item) => ({ ...item }));

  let menuItems;
  try {
    menuItems = JSON.parse(savedMenu);
  } catch {
    throw new Error("Saved menu could not be read.");
  }

  if (
    !Array.isArray(menuItems) ||
    menuItems.some(
      (item) =>
        !item ||
        typeof item.id !== "string" ||
        typeof item.name !== "string" ||
        typeof item.description !== "string" ||
        !Number.isFinite(Number(item.price)) ||
        typeof item.category !== "string" ||
        typeof item.image !== "string" ||
        typeof item.isAvailable !== "boolean"
    )
  ) {
    throw new Error("Saved menu has an invalid format.");
  }

  return menuItems;
}

export function saveMenuItems(menuItems) {
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
  window.dispatchEvent(new Event(MENU_UPDATED_EVENT));
}

export function useMenuItems() {
  const [menuItems, setMenuItems] = useState(getMenuItems);

  useEffect(() => {
    const refreshMenu = () => setMenuItems(getMenuItems());
    const refreshStoredMenu = (event) => {
      if (event.key === MENU_STORAGE_KEY) refreshMenu();
    };

    window.addEventListener(MENU_UPDATED_EVENT, refreshMenu);
    window.addEventListener("storage", refreshStoredMenu);
    return () => {
      window.removeEventListener(MENU_UPDATED_EVENT, refreshMenu);
      window.removeEventListener("storage", refreshStoredMenu);
    };
  }, []);

  return menuItems;
}

export function createMenuItemId() {
  return `food-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
}
