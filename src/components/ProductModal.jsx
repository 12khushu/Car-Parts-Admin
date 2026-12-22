// import { useState, useEffect } from "react";
// import Modal from "./Modal";
// import ConfirmModal from "./ConfirmModal";
// import Input from "./Input";
// import Select from "./Select";
// import Button from "./Button";

// export default function ProductModal({ isOpen, product, productTypes, ymmList, onSave, onClose }) {
//   const [form, setForm] = useState({ name: "", sku: "", typeId: "", price: "", mrp: "", stock: "0", status: "active", ymmIds: [] });
//   const [errors, setErrors] = useState({});
//   const [dirty, setDirty] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [showDiscard, setShowDiscard] = useState(false);

//   useEffect(() => {
//     if (isOpen) {
//       setForm(
//         product
//           ? { ...product, typeId: String(product.typeId), ymmIds: product.ymmIds || [] }
//           : { name: "", sku: "", typeId: "", price: "", mrp: "", stock: "0", status: "active", ymmIds: [] }
//       );
//       setErrors({});
//       setDirty(false);
//       setShowDiscard(false);
//     }
//   }, [isOpen, product]);

//   function updateField(key, value) {
//     setForm((prev) => ({ ...prev, [key]: value }));
//     setDirty(true);
//   }

//   function handleAttemptClose() {
//     if (dirty) setShowDiscard(true);
//     else onClose();
//   }

//   async function handleSubmit(e) {
//     e.preventDefault();
//     const nextErrors = {};
//     if (form.name.trim().length < 3) nextErrors.name = "Name must be at least 3 characters";
//     if (!/^[A-Z0-9-]{3,20}$/.test(form.sku.trim().toUpperCase())) nextErrors.sku = "SKU must be 3–20 letters, numbers, or dashes";
//     if (Number(form.price) <= 0) nextErrors.price = "Price must be greater than 0";
//     if (Number(form.mrp) < Number(form.price)) nextErrors.mrp = "MRP cannot be less than price";
//     if (!form.typeId) nextErrors.typeId = "Choose a product type";
//     if (!form.ymmIds.length) nextErrors.ymmIds = "Choose at least one vehicle";

//     if (Object.keys(nextErrors).length) {
//       setErrors(nextErrors);
//       return;
//     }

//     setSaving(true);
//     try {
//       await onSave({
//         ...form,
//         sku: form.sku.trim().toUpperCase(),
//         typeId: Number(form.typeId),
//         price: Number(form.price),
//         mrp: Number(form.mrp),
//         stock: Number(form.stock),
//       });
//       onClose();
//     } catch (apiErr) {
//       if (apiErr.fields) setErrors(apiErr.fields);
//     } finally {
//       setSaving(false);
//     }
//   }

//   return (
//     <>
//       <Modal
//         isOpen={isOpen}
//         onClose={handleAttemptClose}
//         title={product ? `Edit Part · ${product.sku}` : "Add Car Part"}
//         footer={
//           <>
//             <Button variant="secondary" onClick={handleAttemptClose} disabled={saving}>
//               Cancel
//             </Button>
//             <Button type="submit" form="product-form" loading={saving}>
//               {product ? "Save changes" : "Create part"}
//             </Button>
//           </>
//         }
//       >
//         <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div className="md:col-span-2">
//             <Input id="name" label="Part Name" value={form.name} onChange={(e) => updateField("name", e.target.value)} error={errors.name} />
//           </div>
//           <Input id="sku" label="SKU" value={form.sku} onChange={(e) => updateField("sku", e.target.value)} error={errors.sku} />
//           <Select
//             id="typeId"
//             label="Product Type"
//             value={form.typeId}
//             onChange={(e) => updateField("typeId", e.target.value)}
//             options={productTypes.map((t) => ({ value: String(t.id), label: t.name }))}
//             error={errors.typeId}
//           />
//           <Input id="price" label="Price (₹)" type="number" value={form.price} onChange={(e) => updateField("price", e.target.value)} error={errors.price} />
//           <Input id="mrp" label="MRP (₹)" type="number" value={form.mrp} onChange={(e) => updateField("mrp", e.target.value)} error={errors.mrp} />
//           <Input id="stock" label="Stock" type="number" value={form.stock} onChange={(e) => updateField("stock", e.target.value)} error={errors.stock} />
//           <Select
//             id="status"
//             label="Status"
//             value={form.status}
//             onChange={(e) => updateField("status", e.target.value)}
//             options={[
//               { value: "active", label: "Active" },
//               { value: "draft", label: "Draft" },
//             ]}
//           />
//         </form>
//       </Modal>

//       <ConfirmModal
//         isOpen={showDiscard}
//         title="Discard changes?"
//         message="You have unsaved edits. Closing now will discard them."
//         confirmLabel="Discard changes"
//         cancelLabel="Keep editing"
//         onCancel={() => setShowDiscard(false)}
//         onConfirm={() => {
//           setShowDiscard(false);
//           onClose();
//         }}
//       />
//     </>
//   );
// }

import { useEffect, useState } from "react";
import Modal from "./Modal";
import ConfirmModal from "./ConfirmModal";
import Input from "./Input";
import Select from "./Select";
import Button from "./Button";

const EMPTY_FORM = {
  name: "",
  sku: "",
  typeId: "",
  price: "",
  mrp: "",
  stock: "0",
  status: "active",
  oemText: "",
  imageUrl: "",
  ymmIds: [],
};

export default function ProductModal({
  isOpen,
  product,
  productTypes = [],
  ymmList = [],
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedYmm, setSelectedYmm] = useState("");
  const [errors, setErrors] = useState({});
  const [apiMessage, setApiMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDiscard, setShowDiscard] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (product) {
      setForm({
        name: product.name || "",
        sku: product.sku || "",
        typeId: String(product.typeId || ""),
        price: String(product.price ?? ""),
        mrp: String(product.mrp ?? ""),
        stock: String(product.stock ?? 0),
        status: product.status || "active",
        oemText: Array.isArray(product.oemNumbers) ? product.oemNumbers.join(", ") : "",
        imageUrl: product.imageUrl || "",
        ymmIds: Array.isArray(product.ymmIds) ? product.ymmIds : [],
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setSelectedYmm("");
    setErrors({});
    setApiMessage("");
    setDirty(false);
    setShowDiscard(false);
  }, [isOpen, product]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setDirty(true);
  }

  function addVehicle() {
    const id = Number(selectedYmm);
    if (!id || form.ymmIds.includes(id)) return;
    updateField("ymmIds", [...form.ymmIds, id]);
    setSelectedYmm("");
  }

  function removeVehicle(id) {
    updateField(
      "ymmIds",
      form.ymmIds.filter((item) => item !== id)
    );
  }

  function formatYmmLabel(id) {
    const existing = product?.fitments?.find((f) => f.id === id);
    if (existing) {
      return `${existing.make} ${existing.model} (${existing.startYear}–${existing.endYear})`;
    }
    const y = ymmList.find((item) => item.id === id);
    if (!y) return `Vehicle #${id}`;
    return `${y.code || `Model ${y.modelId}`} (${y.startYear}–${y.endYear})`;
  }

  function handleAttemptClose() {
    if (saving) return;
    if (dirty) setShowDiscard(true);
    else onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const nextErrors = {};
    const skuClean = form.sku.trim().toUpperCase();
    const priceNum = Number(form.price);
    const mrpNum = Number(form.mrp);
    const stockNum = Number(form.stock);
    const imageClean = form.imageUrl.trim();

    if (form.name.trim().length < 3) {
      nextErrors.name = "Name must be at least 3 characters";
    }
    if (!/^[A-Z0-9-]{3,20}$/.test(skuClean)) {
      nextErrors.sku = "SKU must be 3–20 letters, numbers, or dashes";
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      nextErrors.price = "Price must be a number greater than 0";
    }
    if (!Number.isFinite(mrpNum) || mrpNum <= 0) {
      nextErrors.mrp = "MRP must be a number greater than 0";
    } else if (mrpNum < priceNum) {
      nextErrors.mrp = "MRP cannot be less than price";
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      nextErrors.stock = "Stock must be a whole number 0 or more";
    }
    if (!form.typeId) {
      nextErrors.typeId = "Choose a product type";
    }
    if (!form.ymmIds.length) {
      nextErrors.ymmIds = "Choose at least one vehicle";
    }
    if (imageClean && !/^https?:\/\//.test(imageClean)) {
      nextErrors.imageUrl = "Image URL must start with http:// or https://";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const oemNumbers = form.oemText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    setApiMessage("");
    try {
      await onSave({
        name: form.name.trim(),
        sku: skuClean,
        typeId: Number(form.typeId),
        price: priceNum,
        mrp: mrpNum,
        stock: stockNum,
        status: form.status,
        oemNumbers,
        ymmIds: form.ymmIds,
        imageUrl: imageClean || null,
      });
      onClose();
    } catch (apiErr) {
      if (apiErr?.fields) setErrors(apiErr.fields);
      setApiMessage(apiErr?.message || "Could not save part. Please check the fields.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={handleAttemptClose}
        title={product ? `Edit Part · ${product.sku}` : "Add Car Part"}
        description="Validate fields locally and against the API before saving."
        footer={
          <>
            <Button variant="secondary" onClick={handleAttemptClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="product-form" loading={saving}>
              {product ? "Save changes" : "Create part"}
            </Button>
          </>
        }
      >
        {apiMessage && (
          <div role="alert" className="mb-4 p-3 rounded-lg bg-[#FFDAD6] text-[#93000A] text-xs">
            {apiMessage}
          </div>
        )}

        <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Input
              id="part-name"
              label="Part Name"
              placeholder="Front Brake Pad"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              error={errors.name}
            />
          </div>

          <Input
            id="part-sku"
            label="SKU"
            placeholder="DEMO-9001"
            value={form.sku}
            onChange={(e) => updateField("sku", e.target.value)}
            error={errors.sku}
          />

          <Select
            id="part-type"
            label="Product Type"
            placeholder="Choose a product type"
            value={form.typeId}
            onChange={(e) => updateField("typeId", e.target.value)}
            options={productTypes.map((t) => ({ value: String(t.id), label: t.name }))}
            error={errors.typeId}
          />

          <Input
            id="part-price"
            label="Price (₹)"
            type="number"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            error={errors.price}
          />

          <Input
            id="part-mrp"
            label="MRP (₹)"
            type="number"
            value={form.mrp}
            onChange={(e) => updateField("mrp", e.target.value)}
            error={errors.mrp}
          />

          <Input
            id="part-stock"
            label="Stock"
            type="number"
            value={form.stock}
            onChange={(e) => updateField("stock", e.target.value)}
            error={errors.stock}
          />

          <Select
            id="part-status"
            label="Status"
            value={form.status}
            onChange={(e) => updateField("status", e.target.value)}
            options={[
              { value: "active", label: "Active" },
              { value: "draft", label: "Draft" },
            ]}
            error={errors.status}
          />

          <div className="md:col-span-2">
            <Input
              id="part-oem"
              label="OEM Numbers (comma-separated)"
              placeholder="34116858910, 8R0941475B"
              value={form.oemText}
              onChange={(e) => updateField("oemText", e.target.value)}
              error={errors.oemNumbers}
            />
          </div>

          <div className="md:col-span-2">
            <Input
              id="part-image"
              label="Image URL (optional)"
              placeholder="https://..."
              value={form.imageUrl}
              onChange={(e) => updateField("imageUrl", e.target.value)}
              error={errors.imageUrl}
            />
          </div>

          {/* Vehicle Fitment Picker */}
          <div className="md:col-span-2 pt-3 border-t border-[#BEC9C7] flex flex-col gap-2">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Select
                  id="part-ymm"
                  label="Vehicle Fitment (at least 1 required)"
                  placeholder="Select a vehicle..."
                  value={selectedYmm}
                  onChange={(e) => setSelectedYmm(e.target.value)}
                  options={ymmList.map((y) => ({
                    value: String(y.id),
                    label: formatYmmLabel(y.id),
                  }))}
                  error={errors.ymmIds}
                />
              </div>
              <Button variant="secondary" onClick={addVehicle} disabled={!selectedYmm}>
                + Add vehicle
              </Button>
            </div>

            {form.ymmIds.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-1">
                {form.ymmIds.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DAE5E2] text-[#191C1C] text-xs font-medium"
                  >
                    {formatYmmLabel(id)}
                    <button
                      type="button"
                      aria-label={`Remove ${formatYmmLabel(id)}`}
                      onClick={() => removeVehicle(id)}
                      className="hover:text-[#BA1A1A]"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* Stacked Confirm Modal */}
      <ConfirmModal
        isOpen={showDiscard}
        title="Discard changes?"
        message="You have unsaved edits in this form. Closing now will discard them."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onCancel={() => setShowDiscard(false)}
        onConfirm={() => {
          setShowDiscard(false);
          onClose();
        }}
      />
    </>
  );
}
