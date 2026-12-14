import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AVATAR_IMAGES, FOOD_IMAGES } from '../assets/images';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { dbSync, fetchAllFromSupabase, seedAllToSupabase } from '../lib/supabaseDb';
import {
  getInitialRestaurantData,
  getStoredItem,
  setStoredItem,
  STORAGE_KEYS,
} from '../utils/storage';

const RestaurantContext = createContext(null);

export function RestaurantProvider({ children }) {
  const [data, setData] = useState(() => {
    const fresh = getInitialRestaurantData();
    const stored = getStoredItem(STORAGE_KEYS.DATA, null);
    if (stored && stored.menu && stored.orders && stored.tables) {
      const mergedMenu = [...stored.menu];
      fresh.menu.forEach((seedItem) => {
        if (!mergedMenu.some((m) => m.id === seedItem.id)) {
          mergedMenu.push(seedItem);
        }
      });
      return { ...fresh, ...stored, menu: mergedMenu };
    }
    setStoredItem(STORAGE_KEYS.DATA, fresh);
    return fresh;
  });

  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const [isQuickOrderOpen, setIsQuickOrderOpen] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState(
    isSupabaseConfigured ? 'connecting' : 'unconfigured'
  );
  const [supabaseError, setSupabaseError] = useState('');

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

  // Hydrate from Supabase PostgreSQL on mount
  const refreshFromSupabase = useCallback(async (silent = false) => {
    if (!isSupabaseConfigured) {
      setSupabaseStatus('unconfigured');
      return;
    }
    if (!silent) setSupabaseStatus('connecting');
    const result = await fetchAllFromSupabase();

    if (result.status === 'connected' && result.data) {
      setData((prev) => ({
        ...prev,
        categories: result.data.categories.length ? result.data.categories : prev.categories,
        menu: result.data.menu.length ? result.data.menu : prev.menu,
        tables: result.data.tables.length ? result.data.tables : prev.tables,
        customers: result.data.customers.length ? result.data.customers : prev.customers,
        orders: result.data.orders.length ? result.data.orders : prev.orders,
        reservations: result.data.reservations.length
          ? result.data.reservations
          : prev.reservations,
        employees: result.data.employees.length ? result.data.employees : prev.employees,
        inventory: result.data.inventory.length ? result.data.inventory : prev.inventory,
        settings: result.data.settings ? { ...prev.settings, ...result.data.settings } : prev.settings,
        notifications: result.data.notifications.length
          ? result.data.notifications
          : prev.notifications,
      }));
      setSupabaseStatus('connected');
      setSupabaseError('');
      return;
    }

    if (result.status === 'empty') {
      // Tables exist in Supabase and are empty — seed initial restaurant dataset automatically!
      const initialSnapshot = getStoredItem(STORAGE_KEYS.DATA, null) || getInitialRestaurantData();
      const seeded = await seedAllToSupabase(initialSnapshot);
      if (seeded.ok) {
        setSupabaseStatus('connected');
        setSupabaseError('');
      } else {
        setSupabaseStatus('error');
        setSupabaseError(seeded.error || '');
      }
      return;
    }

    setSupabaseStatus(result.status);
    setSupabaseError(result.error || '');
  }, []);

  useEffect(() => {
    refreshFromSupabase();
  }, [refreshFromSupabase]);

  // Instant cross-tab sync (when Customer orders in Tab A and Admin is open in Tab B)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.DATA && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.orders) {
            setData((prev) => ({ ...prev, ...parsed }));
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Live Supabase Realtime sync + background polling for orders & reservations from other devices
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    const channel = supabase
      .channel('tanho-live-orders-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          refreshFromSupabase(true);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        () => {
          refreshFromSupabase(true);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        () => {
          refreshFromSupabase(true);
        }
      )
      .subscribe();

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshFromSupabase(true);
      }
    }, 10000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [refreshFromSupabase]);

  const syncLocalToSupabase = async () => {
    if (!isSupabaseConfigured) {
      showToast('Supabase sozlanmagan (.env ni tekshiring)', 'error');
      return;
    }
    setSupabaseStatus('connecting');
    const res = await seedAllToSupabase(data);
    if (res.ok) {
      setSupabaseStatus('connected');
      setSupabaseError('');
      showToast('Barcha maʼlumotlar Supabase bazasiga sinxronlandi!');
    } else {
      setSupabaseStatus('needs_schema');
      setSupabaseError(res.error || '');
      showToast(`Supabase xatosi: ${res.error}`, 'error');
    }
  };

  const setActiveBranch = (branchId) => {
    setData((prev) => ({ ...prev, activeBranchId: branchId }));
    const branch = data.branches.find((b) => b.id === branchId);
    if (branch) showToast(`${branch.name}`, 'info');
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
    dbSync.upsertMenuItem(newItem);
    showToast(`"${newItem.name}" menyuga qoʻshildi`);
  };

  const updateMenuItem = (id, updates) => {
    let updatedRecord = null;
    setData((prev) => ({
      ...prev,
      menu: prev.menu.map((m) => {
        if (m.id !== id) return m;
        updatedRecord = { ...m, ...updates, price: Number(updates.price ?? m.price) };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertMenuItem(updatedRecord);
    showToast('Menyu yangilandi');
  };

  const deleteMenuItem = (id) => {
    setData((prev) => ({ ...prev, menu: prev.menu.filter((m) => m.id !== id) }));
    dbSync.deleteMenuItem(id);
    showToast('Taom oʻchirildi', 'warning');
  };

  // --- CATEGORIES CRUD ---
  const addCategory = (cat) => {
    const newCat = { ...cat, id: `cat-${Date.now()}`, status: cat.status || 'Active' };
    setData((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    dbSync.upsertCategory(newCat);
    showToast(`"${newCat.name}" kategoriyasi yaratildi`);
  };

  const updateCategory = (id, updates) => {
    let updatedCat = null;
    setData((prev) => {
      const oldCat = prev.categories.find((c) => c.id === id);
      const nextCategories = prev.categories.map((c) => {
        if (c.id !== id) return c;
        updatedCat = { ...c, ...updates };
        return updatedCat;
      });
      const nextMenu =
        oldCat && updates.name && oldCat.name !== updates.name
          ? prev.menu.map((m) => (m.category === oldCat.name ? { ...m, category: updates.name } : m))
          : prev.menu;
      return { ...prev, categories: nextCategories, menu: nextMenu };
    });
    if (updatedCat) dbSync.upsertCategory(updatedCat);
    showToast('Kategoriya yangilandi');
  };

  const deleteCategory = (id) => {
    setData((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    dbSync.deleteCategory(id);
    showToast('Kategoriya oʻchirildi', 'warning');
  };

  // --- ORDERS CRUD ---
  const addOrder = (orderInput) => {
    const uniqueSuffix = String(Date.now()).slice(-5);
    const total = (orderInput.items || []).reduce(
      (sum, item) => sum + Number(item.price) * Number(item.qty),
      0
    );
    const matchedCustomer = data.customers.find(
      (c) => c.name.toLowerCase() === String(orderInput.customerName || '').toLowerCase()
    );
    const newOrder = {
      id: `ORD-${uniqueSuffix}`,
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

    const newNotification = {
      id: `notif-${Date.now()}`,
      title: `New Order ${newOrder.id}`,
      message: `${newOrder.customerName} · ${newOrder.orderType}`,
      time: 'Just now',
      read: false,
      type: 'order',
    };

    let updatedCustomer = null;
    setData((prev) => {
      const nextCustomers = matchedCustomer
        ? prev.customers.map((c) => {
            if (c.id !== matchedCustomer.id) return c;
            updatedCustomer = {
              ...c,
              totalOrders: c.totalOrders + 1,
              totalSpent: Number((c.totalSpent + newOrder.total).toFixed(2)),
            };
            return updatedCustomer;
          })
        : prev.customers;

      return {
        ...prev,
        orders: [newOrder, ...prev.orders],
        customers: nextCustomers,
        notifications: [newNotification, ...prev.notifications],
      };
    });

    dbSync.upsertOrder(newOrder);
    dbSync.upsertNotification(newNotification);
    if (updatedCustomer) dbSync.upsertCustomer(updatedCustomer);
    showToast(`Buyurtma ${newOrder.id} yaratildi`);
    return newOrder;
  };

  const updateOrder = (id, updates) => {
    let updatedRecord = null;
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
        updatedRecord = { ...o, ...updates, items, total };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertOrder(updatedRecord);
    showToast(`Buyurtma ${id} yangilandi`);
  };

  const deleteOrder = (id) => {
    setData((prev) => ({ ...prev, orders: prev.orders.filter((o) => o.id !== id) }));
    dbSync.deleteOrder(id);
    showToast(`Buyurtma ${id} oʻchirildi`, 'warning');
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
    dbSync.upsertTable(newTable);
    showToast(`Stol ${newTable.number} qoʻshildi`);
  };

  const updateTable = (id, updates) => {
    let updatedRecord = null;
    setData((prev) => ({
      ...prev,
      tables: prev.tables.map((t) => {
        if (t.id !== id) return t;
        updatedRecord = { ...t, ...updates, capacity: Number(updates.capacity ?? t.capacity) };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertTable(updatedRecord);
    showToast('Stol holati yangilandi');
  };

  const deleteTable = (id) => {
    setData((prev) => ({ ...prev, tables: prev.tables.filter((t) => t.id !== id) }));
    dbSync.deleteTable(id);
    showToast('Stol oʻchirildi', 'warning');
  };

  // --- RESERVATIONS CRUD ---
  const addReservation = (res) => {
    const uniqueSuffix = String(Date.now()).slice(-5);
    const newRes = {
      ...res,
      id: `RES-${uniqueSuffix}`,
      guests: Number(res.guests),
      status: res.status || (data.settings.autoApproveReservations ? 'Approved' : 'Pending'),
    };
    const newNotification = {
      id: `notif-${Date.now()}`,
      title: `Yangi stol broni ${newRes.id}`,
      message: `${newRes.customerName} · ${newRes.tableNumber} (${newRes.guests} kishi) · ${newRes.date} ${newRes.time}`,
      time: 'Hozirgina',
      read: false,
      type: 'reservation',
    };

    let updatedTable = null;
    setData((prev) => ({
      ...prev,
      reservations: [newRes, ...prev.reservations],
      notifications: [newNotification, ...prev.notifications],
      tables: prev.tables.map((tb) => {
        if (tb.number !== newRes.tableNumber) return tb;
        updatedTable = { ...tb, status: 'Reserved', currentOrder: newRes.id };
        return updatedTable;
      }),
    }));

    dbSync.upsertReservation(newRes);
    dbSync.upsertNotification(newNotification);
    if (updatedTable) dbSync.upsertTable(updatedTable);
    showToast(`Bron ${newRes.id} qabul qilindi`);
    return newRes;
  };

  const updateReservation = (id, updates) => {
    let updatedRecord = null;
    setData((prev) => ({
      ...prev,
      reservations: prev.reservations.map((r) => {
        if (r.id !== id) return r;
        updatedRecord = { ...r, ...updates, guests: Number(updates.guests ?? r.guests) };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertReservation(updatedRecord);
    showToast(`Bron ${id} yangilandi`);
  };

  const deleteReservation = (id) => {
    setData((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((r) => r.id !== id),
    }));
    dbSync.deleteReservation(id);
    showToast(`Bron ${id} oʻchirildi`, 'warning');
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
    dbSync.upsertCustomer(newCust);
    showToast(`Mijoz "${newCust.name}" qoʻshildi`);
  };

  const updateCustomer = (id, updates) => {
    let updatedRecord = null;
    setData((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== id) return c;
        updatedRecord = { ...c, ...updates };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertCustomer(updatedRecord);
    showToast('Mijoz profili yangilandi');
  };

  const deleteCustomer = (id) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== id),
    }));
    dbSync.deleteCustomer(id);
    showToast('Mijoz oʻchirildi', 'warning');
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
    dbSync.upsertEmployee(newEmp);
    showToast(`Xodim "${newEmp.name}" qoʻshildi`);
  };

  const updateEmployee = (id, updates) => {
    let updatedRecord = null;
    setData((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => {
        if (e.id !== id) return e;
        updatedRecord = { ...e, ...updates, salary: Number(updates.salary ?? e.salary) };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertEmployee(updatedRecord);
    showToast('Xodim maʼlumotlari yangilandi');
  };

  const deleteEmployee = (id) => {
    setData((prev) => ({ ...prev, employees: prev.employees.filter((e) => e.id !== id) }));
    dbSync.deleteEmployee(id);
    showToast('Xodim oʻchirildi', 'warning');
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
    dbSync.upsertInventory(newItem);
    showToast(`"${newItem.name}" omborga qoʻshildi`);
  };

  const updateInventoryItem = (id, updates) => {
    let updatedRecord = null;
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => {
        if (i.id !== id) return i;
        updatedRecord = {
          ...i,
          ...updates,
          quantity: Number(updates.quantity ?? i.quantity),
          minThreshold: Number(updates.minThreshold ?? i.minThreshold),
          purchasePrice: Number(updates.purchasePrice ?? i.purchasePrice),
        };
        return updatedRecord;
      }),
    }));
    if (updatedRecord) dbSync.upsertInventory(updatedRecord);
    showToast('Ombor yangilandi');
  };

  const deleteInventoryItem = (id) => {
    setData((prev) => ({ ...prev, inventory: prev.inventory.filter((i) => i.id !== id) }));
    dbSync.deleteInventory(id);
    showToast('Masalliq oʻchirildi', 'warning');
  };

  // --- SETTINGS & NOTIFICATIONS ---
  const updateSettings = (updates) => {
    let nextSettings = null;
    setData((prev) => {
      nextSettings = { ...prev.settings, ...updates };
      return { ...prev, settings: nextSettings };
    });
    if (nextSettings) dbSync.upsertSettings(nextSettings);
    showToast('Sozlamalar saqlandi');
  };

  const markNotificationRead = (id) => {
    let updatedNotif = null;
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => {
        if (n.id !== id) return n;
        updatedNotif = { ...n, read: true };
        return updatedNotif;
      }),
    }));
    if (updatedNotif) dbSync.upsertNotification(updatedNotif);
  };

  const markAllNotificationsRead = () => {
    setData((prev) => {
      const updated = prev.notifications.map((n) => ({ ...n, read: true }));
      updated.forEach((n) => dbSync.upsertNotification(n));
      return { ...prev, notifications: updated };
    });
    showToast('Barcha bildirishnomalar oʻqildi', 'info');
  };

  const resetDemoData = async () => {
    const fresh = getInitialRestaurantData();
    setData(fresh);
    setStoredItem(STORAGE_KEYS.DATA, fresh);
    if (isSupabaseConfigured) {
      await seedAllToSupabase(fresh);
    }
    showToast('Demo maʼlumotlar tiklandi', 'info');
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
        supabaseStatus,
        supabaseError,
        refreshFromSupabase,
        syncLocalToSupabase,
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
