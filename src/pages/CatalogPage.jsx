import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/client";
import { useLiveUpdates } from "../hooks/useLiveUpdates";
import {
  Button,
  ConfirmModal,
  Input,
  Pagination,
  ProductModal,
  Select,
} from "../components";

export default function CatalogPage({ token, onLogout }) {
  // Catalog data & query state
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [makeId, setMakeId] = useState("");
  const [modelId, setModelId] = useState("");
  const [year, setYear] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  // Reference lists
  const [makes, setMakes] = useState([]);
  const [models, setModels] = useState([]);
  const [ymmList, setYmmList] = useState([]);
  const [productTypes, setProductTypes] = useState([]);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Live order notifications
  const [latestOrder, setLatestOrder] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  // Load makes, product types, and full YMM list once
  useEffect(() => {
    Promise.all([
      apiFetch("/api/makes"),
      apiFetch("/api/product-types"),
      apiFetch("/api/ymm"),
    ])
      .then(([makesRes, typesRes, ymmRes]) => {
        setMakes(makesRes.data || []);
        setProductTypes(typesRes.data || []);
        setYmmList(ymmRes.data || []);
      })
      .catch(() => {});
  }, []);

  // Cascade: Make -> Models
  useEffect(() => {
    setModelId("");
    setYear("");
    if (!makeId) {
      setModels([]);
      return;
    }
    apiFetch(`/api/models?makeId=${makeId}`)
      .then((res) => setModels(res.data || []))
      .catch(() => setModels([]));
  }, [makeId]);

  // Cascade: Model -> Available years from YMM
  const yearOptions = useMemo(() => {
    if (!modelId) return [];
    const matching = ymmList.filter((y) => String(y.modelId) === String(modelId));
    const years = new Set();
    matching.forEach((y) => {
      for (let yr = y.startYear; yr <= y.endYear; yr += 1) years.add(yr);
    });
    return Array.from(years)
      .sort((a, b) => b - a)
      .map((yr) => ({ value: String(yr), label: String(yr) }));
  }, [modelId, ymmList]);

  // Fetch paginated products
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search.trim()) params.set("search", search.trim());
    if (makeId) params.set("makeId", makeId);
    if (modelId) params.set("modelId", modelId);
    if (year) params.set("year", year);
    if (statusFilter) params.set("status", statusFilter);

    try {
      const res = await apiFetch(`/api/products?${params.toString()}`);
      setProducts(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [page, search, makeId, modelId, year, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadProducts, 200);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  // WebSocket live stock & new orders
  const { status: wsStatus, muted, toggleMute } = useLiveUpdates({
    token,
    onStockUpdate: (productId, newStock) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
      );
    },
    onNewOrder: (order) => {
      setLatestOrder(order);
      setUnreadCount((c) => c + 1);
    },
    onUnauthorized: onLogout,
  });

  async function handleSaveProduct(payload) {
    if (editingProduct) {
      await apiFetch(`/api/products/${editingProduct.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch("/api/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    loadProducts();
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/products/${deletingProduct.id}`, { method: "DELETE" });
      setDeletingProduct(null);
      loadProducts();
    } catch (err) {
      setError(err.message || "Could not delete product.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleLogoutClick() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {}
    onLogout();
  }

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#191C1C] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#BEC9C7]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold text-[#191C1C]">Admin</h1>
            <p className="text-xs text-[#3F4947]">Car Parts Catalog</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            {/* WebSocket Status */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                wsStatus === "live"
                  ? "bg-[#DCFCE7] text-[#14532D]"
                  : "bg-[#FEF3C7] text-[#78350F]"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  wsStatus === "live" ? "bg-[#15803D]" : "bg-[#B45309]"
                }`}
              />
              {wsStatus === "live" ? "Live updates" : "Reconnecting..."}
            </span>

            {/* Mute Button */}
            <Button variant="secondary" onClick={toggleMute} className="min-h-[34px] px-3 text-xs">
              {muted ? "Muted" : "Sound on"}
            </Button>

            {/* Unread Bell */}
            <button
              type="button"
              onClick={() => setUnreadCount(0)}
              aria-label={`${unreadCount} unread orders`}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#BEC9C7] bg-white hover:bg-[#F2F4F3]"
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#A73A00] text-white text-[11px] flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <span className="hidden md:inline text-xs text-[#3F4947]">{user.email}</span>
            <Button variant="secondary" onClick={handleLogoutClick} className="min-h-[34px] px-4 text-xs">
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 pb-28 flex flex-col gap-5 flex-1">
        {/* Search & Cascading Filters */}
        <section className="rounded-xl bg-white border border-[#BEC9C7] p-4 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[220px]">
            <Input
              id="search"
              label="Search parts"
              type="search"
              placeholder="Name, SKU, or OEM number..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="w-40">
            <Select
              id="make"
              label="Make"
              placeholder="All Makes"
              value={makeId}
              options={makes.map((m) => ({ value: String(m.id), label: m.name }))}
              onChange={(e) => {
                setMakeId(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="w-40">
            <Select
              id="model"
              label="Model"
              placeholder={makeId ? "All Models" : "Choose Make"}
              disabled={!makeId}
              value={modelId}
              options={models.map((m) => ({ value: String(m.id), label: m.name }))}
              onChange={(e) => {
                setModelId(e.target.value);
                setYear("");
                setPage(1);
              }}
            />
          </div>

          <div className="w-28">
            <Select
              id="year"
              label="Year"
              placeholder="Any Year"
              disabled={!modelId}
              value={year}
              options={yearOptions}
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="w-32">
            <Select
              id="status"
              label="Status"
              placeholder="All Status"
              value={statusFilter}
              options={[
                { value: "active", label: "Active" },
                { value: "draft", label: "Draft" },
              ]}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <Button
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
          >
            + Add part
          </Button>
        </section>

        {/* Loading / Error / Empty / Data Views */}
        {error ? (
          <div className="rounded-xl bg-[#FFDAD6] border border-[#BA1A1A]/30 p-6 flex items-center justify-between">
            <span className="text-sm text-[#93000A]">{error}</span>
            <Button variant="secondary" onClick={loadProducts}>
              Retry
            </Button>
          </div>
        ) : loading ? (
          <div className="rounded-xl bg-white border border-[#BEC9C7] p-12 text-center text-sm text-[#3F4947]">
            Loading car parts...
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#BEC9C7] p-12 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-[#3F4947]">No car parts match your search or filters.</p>
            <Button
              variant="secondary"
              onClick={() => {
                setSearch("");
                setMakeId("");
                setModelId("");
                setYear("");
                setStatusFilter("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <section className="rounded-xl bg-white border border-[#BEC9C7] overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#F2F4F3] border-b border-[#BEC9C7] text-xs uppercase text-[#3F4947]">
                  <tr>
                    <th className="px-4 py-3">Image</th>
                    <th className="px-4 py-3"> Name</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BEC9C7] text-sm">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F2F4F3]">
                      <td className="px-4 py-3">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-11 h-11 rounded object-cover border border-[#BEC9C7]"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded bg-[#ECEEED] flex items-center justify-center text-xs text-[#3F4947]">
                            N/A
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 max-w-md">
                        <div className="font-medium text-[#191C1C]">{p.name}</div>
                        <div className="text-xs font-mono text-[#3F4947]">
                          {p.oemNumbers?.length ? `OEM: ${p.oemNumbers.join(", ")}` : "No OEM listed"}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                      <td className="px-4 py-3 text-xs text-[#3F4947]">{p.type?.name || "—"}</td>
                      <td className="px-4 py-3 tabular-nums">
                        <div className="font-medium">₹{p.price.toLocaleString("en-IN")}</div>
                        <div className="text-xs text-[#3F4947] line-through">
                          ₹{p.mrp.toLocaleString("en-IN")}
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            p.stock === 0
                              ? "bg-[#FFDAD6] text-[#93000A]"
                              : p.stock <= 3
                              ? "bg-[#FEF3C7] text-[#78350F]"
                              : "bg-[#ECEEED] text-[#191C1C]"
                          }`}
                        >
                          {p.stock} in stock
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            p.status === "active"
                              ? "bg-[#DCFCE7] text-[#14532D]"
                              : "bg-[#ECEEED] text-[#3F4947]"
                          }`}
                        >
                          {p.status === "active" ? "Active" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="icon"
                            aria-label={`Edit ${p.sku}`}
                            onClick={() => {
                              setEditingProduct(p);
                              setFormOpen(true);
                            }}
                          >
                            ✎
                          </Button>
                          <Button
                            variant="icon"
                            aria-label={`Delete ${p.sku}`}
                            onClick={() => setDeletingProduct(p)}
                            className="text-[#BA1A1A]"
                          >
                            🗑
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#BEC9C7]">
              {products.map((p) => (
                <article key={p.id} className="p-4 flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="w-14 h-14 rounded object-cover border border-[#BEC9C7]" />
                    ) : (
                      <div className="w-14 h-14 rounded bg-[#ECEEED] flex items-center justify-center text-xs text-[#3F4947]">
                        N/A
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs font-mono text-[#3F4947]">
                        <span>{p.sku}</span>
                        <span>{p.status}</span>
                      </div>
                      <h2 className="text-sm font-medium text-[#191C1C] mt-0.5">{p.name}</h2>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">₹{p.price.toLocaleString("en-IN")}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#ECEEED]">{p.stock} stock</span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="secondary"
                        className="min-h-[32px] px-3 text-xs"
                        onClick={() => {
                          setEditingProduct(p);
                          setFormOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        className="min-h-[32px] px-3 text-xs"
                        onClick={() => setDeletingProduct(p)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              onPageChange={setPage}
            />
          </section>
        )}
      </main>

      {/* Live New Order Toast */}
      {latestOrder && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-30 w-80 rounded-xl bg-white border border-[#BEC9C7] shadow-lg p-4 flex items-start justify-between gap-3"
        >
          <div className="text-xs">
            <div className="font-semibold text-[#191C1C]">New Order · {latestOrder.orderNumber}</div>
            <p className="text-[#3F4947] mt-0.5">
              {latestOrder.customerName} ordered {latestOrder.productName} (×{latestOrder.quantity})
            </p>
            <div className="font-mono text-[#004541] mt-1 tabular-nums">
              ₹{latestOrder.total.toLocaleString("en-IN")}
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss order notification"
            onClick={() => setLatestOrder(null)}
            className="text-xs text-[#3F4947] hover:text-[#191C1C]"
          >
            ✕
          </button>
        </aside>
      )}

      {/* Add / Edit Product Modal */}
      <ProductModal
        isOpen={formOpen}
        product={editingProduct}
        productTypes={productTypes}
        ymmList={ymmList}
        onSave={handleSaveProduct}
        onClose={() => setFormOpen(false)}
      />

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingProduct)}
        title={`Delete ${deletingProduct?.sku || "part"}?`}
        message={`"${deletingProduct?.name}" will be permanently removed from the catalog.`}
        confirmLabel="Delete part"
        cancelLabel="Cancel"
        loading={deleting}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}