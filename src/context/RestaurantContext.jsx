import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AVATAR_IMAGES, FOOD_IMAGES } from '../assets/images';
import {
  getInitialRestaurantData,
  getStoredItem,
  setStoredItem,
  STORAGE_KEYS,
} from '../utils/storage';

const RestaurantContext = createContext(null);

export function RestaurantProvider({ children }) {
  const [data, setData] = useState(() => {
    const stored = getStoredItem(STORAGE_KEYS.DATA, null);
    if (stored && stored.menu && stored.orders && stored.tables) {
      return { ...getInitialRestaurantData(), ...stored };
    }
    const fresh = getInitialRestaurantData();
    setStoredItem(STORAGE_KEYS.DATA, fresh);
    return fresh;
  });

  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState(false);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.DATA, data);
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    if (data.settings?.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings?.theme]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setActiveBranch = (branchId) => {
    setData((prev) => ({ ...prev, activeBranchId: branchId }));
    const branch = data.branches.find((b) => b.id === branchId);
    if (branch) showToast(`Switched branch to ${branch.name}`, 'info');
  };

  // --- MENU CRUD ---
  const addMenuItem = (item) => {
    const newItem = {
      ...item,
      id: `menu-${Date.now()}`,
      price: Number(item.price),
      ordersCount: 0,
      image: item.image || FOOD_IMAGES.truffleBurger,
    };
    setData((prev) => ({ ...prev, menu: [newItem, ...prev.menu] }));
    showToast(`Added "${newItem.name}" to the menu`);
  };

  const updateMenuItem = (id, updates) => {
    setData((prev) => ({
      ...prev,
      menu: prev.menu.map((m) =>
        m.id === id ? { ...m, ...updates, price: Number(updates.price ?? m.price) } : m
      ),
    }));
    showToast('Menu item updated');
  };

  const deleteMenuItem = (id) => {
    setData((prev) => ({ ...prev, menu: prev.menu.filter((m) => m.id !== id) }));
    showToast('Menu item removed', 'warning');
  };

  // --- CATEGORIES CRUD ---
  const addCategory = (cat) => {
    const newCat = { ...cat, id: `cat-${Date.now()}`, status: cat.status || 'Active' };
    setData((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    showToast(`Category "${newCat.name}" created`);
  };

  const updateCategory = (id, updates) => {
    setData((prev) => {
      const oldCat = prev.categories.find((c) => c.id === id);
      const nextCategories = prev.categories.map((c) => (c.id === id ? { ...c, ...updates } : c));
      const nextMenu =
        oldCat && updates.name && oldCat.name !== updates.name
          ? prev.menu.map((m) => (m.category === oldCat.name ? { ...m, category: updates.name } : m))
          : prev.menu;
      return { ...prev, categories: nextCategories, menu: nextMenu };
    });
    showToast('Category updated');
  };

  const deleteCategory = (id) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    showToast('Category deleted', 'warning');
  };

  // --- ORDERS CRUD ---
  const addOrder = (orderInput) => {
    const nextNum = 2416 + data.orders.length;
    const total = (orderInput.items || []).reduce(
      (sum, item) => sum + Number(item.price) * Number(item.qty),
      0
    );
    const matchedCustomer = data.customers.find(
      (c) => c.name.toLowerCase() === String(orderInput.customerName || '').toLowerCase()
    );
    const newOrder = {
      id: `ORD-${nextNum}`,
      customerId: matchedCustomer?.id || `cust-${Date.now()}`,
      customerName: orderInput.customerName,
      customerAvatar: matchedCustomer?.avatar || AVATAR_IMAGES[0],
      tableNumber: orderInput.tableNumber || 'T-01',
      orderType: orderInput.orderType || 'Dine-In',
      items: orderInput.items,
      total: Number(total.toFixed(2)),
      paymentStatus: orderInput.paymentStatus || 'Unpaid',
      status: orderInput.status || 'Pending',
      date: orderInput.date || new Date().toISOString().slice(0, 10),
      time: new Date().toTimeString().slice(0, 5),
      notes: orderInput.notes || '',
    };

    setData((prev) => {
      const nextCustomers = matchedCustomer
        ? prev.customers.map((c) =>
            c.id === matchedCustomer.id
              ? {
                  ...c,
                  totalOrders: c.totalOrders + 1,
                  totalSpent: Number((c.totalSpent + newOrder.total).toFixed(2)),
                }
              : c
          )
        : prev.customers;

      const nextNotifications = [
        {
          id: `notif-${Date.now()}`,
          title: `New Order ${newOrder.id}`,
          message: `${newOrder.customerName} placed a ${newOrder.orderType} order ($${newOrder.total.toFixed(2)}).`,
          time: 'Just now',
          read: false,
          type: 'order',
        },
        ...prev.notifications,
      ];

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        customers: nextCustomers,
        notifications: nextNotifications,
      };
    });
    showToast(`Order ${newOrder.id} created successfully`);
    return newOrder;
  };

  const updateOrder = (id, updates) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.id !== id) return o;
        const items = updates.items ?? o.items;
        const total = updates.items
          ? Number(
              items
                .reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0)
                .toFixed(2)
            )
          : updates.total ?? o.total;
        return { ...o, ...updates, items, total };
      }),
    }));
    showToast(`Order ${id} updated`);
  };

  const deleteOrder = (id) => {
    setData((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }));
    showToast(`Order ${id} deleted`, 'warning');
  };

  // --- TABLES CRUD ---
  const addTable = (table) => {
    const newTable = {
      ...table,
      id: `tbl-${Date.now()}`,
      capacity: Number(table.capacity),
      currentOrder: '',
    };
    setData((prev) => ({ ...prev, tables: [...prev.tables, newTable] }));
    showToast(`Table ${newTable.number} added to floor plan`);
  };

  const updateTable = (id, updates) => {
    setData((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === id
          ? { ...t, ...updates, capacity: Number(updates.capacity ?? t.capacity) }
          : t
      ),
    }));
    showToast('Table updated');
  };

  const deleteTable = (id) => {
    setData((prev) => ({ ...prev, tables: prev.tables.filter((t) => t.id !== id) }));
    showToast('Table removed', 'warning');
  };

  // --- RESERVATIONS CRUD ---
  const addReservation = (res) => {
    const nextNum = 306 + data.reservations.length;
    const newRes = {
      ...res,
      id: `RES-${nextNum}`,
      guests: Number(res.guests),
      status: res.status || (data.settings.autoApproveReservations ? 'Approved' : 'Pending'),
    };
    setData((prev) => ({ ...prev, reservations: [newRes, ...prev.reservations] }));
    showToast(`Reservation ${newRes.id} created`);
  };

  const updateReservation = (id, updates) => {
    setData((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) =>
        r.id === id ? { ...r, ...updates, guests: Number(updates.guests ?? r.guests) } : r
      ),
    }));
    showToast(`Reservation ${id} updated`);
  };

  const deleteReservation = (id) => {
    setData((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((r) => r.id !== id),
    }));
    showToast(`Reservation ${id} removed`, 'warning');
  };

  // --- CUSTOMERS CRUD ---
  const addCustomer = (cust) => {
    const newCust = {
      ...cust,
      id: `cust-${Date.now()}`,
      avatar: cust.avatar || AVATAR_IMAGES[Math.floor(Math.random() * AVATAR_IMAGES.length)],
      totalOrders: 0,
      totalSpent: 0,
      registeredAt: new Date().toISOString().slice(0, 10),
      tier: cust.tier || 'Regular',
    };
    setData((prev) => ({ ...prev, customers: [newCust, ...prev.customers] }));
    showToast(`Customer "${newCust.name}" added`);
  };

  const updateCustomer = (id, updates) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    showToast('Customer profile updated');
  };

  const deleteCustomer = (id) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
    }));
    showToast('Customer removed', 'warning');
  };

  // --- EMPLOYEES CRUD ---
  const addEmployee = (emp) => {
    const newEmp = {
      ...emp,
      id: `emp-${Date.now()}`,
      salary: Number(emp.salary),
      joinedAt: emp.joinedAt || new Date().toISOString().slice(0, 10),
      avatar: emp.avatar || AVATAR_IMAGES[Math.floor(Math.random() * AVATAR_IMAGES.length)],
    };
    setData((prev) => ({ ...prev, employees: [newEmp, ...prev.employees] }));
    showToast(`Employee "${newEmp.name}" added`);
  };

  const updateEmployee = (id, updates) => {
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.id === id ? { ...e, ...updates, salary: Number(updates.salary ?? e.salary) } : e
      ),
    }));
    showToast('Employee record updated');
  };

  const deleteEmployee = (id) => {
    setData((prev) => ({ ...prev, employees: prev.employees.filter((e) => e.id !== id) }));
    showToast('Employee removed', 'warning');
  };

  // --- INVENTORY CRUD ---
  const addInventoryItem = (item) => {
    const newItem = {
      ...item,
      id: `inv-${Date.now()}`,
      quantity: Number(item.quantity),
      minThreshold: Number(item.minThreshold || 10),
      purchasePrice: Number(item.purchasePrice),
      lastRestocked: new Date().toISOString().slice(0, 10),
    };
    setData((prev) => ({ ...prev, inventory: [newItem, ...prev.inventory] }));
    showToast(`Ingredient "${newItem.name}" added to inventory`);
  };

  const updateInventoryItem = (id, updates) => {
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === id
          ? {
              ...i,
              ...updates,
              quantity: Number(updates.quantity ?? i.quantity),
              minThreshold: Number(updates.minThreshold ?? i.minThreshold),
              purchasePrice: Number(updates.purchasePrice ?? i.purchasePrice),
            }
          : i
      ),
    }));
    showToast('Inventory updated');
  };

  const deleteInventoryItem = (id) => {
    setData((prev) => ({ ...prev, inventory: prev.inventory.filter((i) => i.id !== id) }));
    showToast('Inventory item deleted', 'warning');
  };

  // --- SETTINGS & NOTIFICATIONS ---
  const updateSettings = (updates) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...updates } }));
    showToast('Restaurant settings saved');
  };

  const markNotificationRead = (id) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read', 'info');
  };

  const resetDemoData = () => {
    const fresh = getInitialRestaurantData();
    setData(fresh);
    setStoredItem(STORAGE_KEYS.DATA, fresh);
    showToast('Demo data restored to defaults', 'info');
  };

  return (
    <RestaurantContext.Provider
      value={{
        ...data,
        globalSearch,
        setGlobalSearch,
        setActiveBranch,
        toasts,
        showToast,
        dismissToast,
        isQuickOrderOpen,
        setIsQuickOrderOpen,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        addCategory,
        updateCategory,
        deleteCategory,
        addOrder,
        updateOrder,
        deleteOrder,
        addTable,
        updateTable,
        deleteTable,
        addReservation,
        updateReservation,
        deleteReservation,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        updateSettings,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

export const useRestaurant = () => {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error('useRestaurant must be used inside RestaurantProvider');
  return ctx;
};

