import { useState } from "react";

const SAMPLE_PRESET = {
  productName: "Florentine Wooden Salad Bowl",
  description:
    "A match made in summer - salads and wooden bowls. Handpainted on mango wood, this compact salad bowl serves a supper for two.",
};

export default function JobForm({ onSubmit, loading }) {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const fillPreset = () => {
    setProductName(SAMPLE_PRESET.productName);
    setDescription(SAMPLE_PRESET.description);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("productName", productName);
    formData.append("description", description);
    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    const success = await onSubmit(formData);
    if (success) {
      setProductName("");
      setDescription("");
      setSelectedFile(null);
    }
  };

  return (
    <div className="card">
      <div className="card-title">
        <span>Create Product Job</span>
        <button type="button" className="btn-preset" onClick={fillPreset}>
          Fill Sample Preset
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="label" htmlFor="productName">
            Product Name *
          </label>
          <input
            id="productName"
            type="text"
            className="input"
            placeholder="e.g. Florentine Wooden Salad Bowl"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="description">
            Product Description
          </label>
          <textarea
            id="description"
            className="textarea"
            rows="4"
            placeholder="Describe your product..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="image">
            Product Reference Image
          </label>
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={(e) => setSelectedFile(e.target.files[0])}
            style={{ color: "#9ca3af" }}
          />
        </div>

        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? "Processing Job..." : "Generate Creative Content"}
        </button>
      </form>
    </div>
  );
}
