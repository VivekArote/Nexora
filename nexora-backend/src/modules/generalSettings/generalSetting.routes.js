import express from "express";
import {
  createGeneralSetting,
  getGeneralSettings,
  getGeneralSettingsByCategory,
  getGeneralSettingById,
  updateGeneralSetting,
  deleteGeneralSetting,
  getGeneralSettingCategories,
  createLeadStatus,
  createProductType,
  createIndustryType,
  createTypeOfBuyer,
  getLeadStatuses,
  getProductTypes,
  getIndustryTypes,
  getTypeOfBuyers,
  productTypeHandlers,
} from "./generalSetting.controller.js";
import { validateGeneralSetting, attachCategory } from "./generalSetting.validation.js";
import protect from "../../middlewares/auth.middleware.js";
import role from "../../middlewares/role.middleware.js";

// ── Main general-settings router (/api/general-settings) ─────────────────────
const router = express.Router();

router.get("/categories", protect, getGeneralSettingCategories);
router.get("/category/:category", protect, getGeneralSettingsByCategory);
router.get("/lead-status", protect, getLeadStatuses);
router.get("/product-type", protect, getProductTypes);
router.get("/product-types", protect, getProductTypes);
router.get("/industry-type", protect, getIndustryTypes);
router.get("/industry-types", protect, getIndustryTypes);
router.get("/type-of-buyer", protect, getTypeOfBuyers);
router.get("/type-of-buyers", protect, getTypeOfBuyers);
router.get("/", protect, getGeneralSettings);
router.get("/:id", protect, getGeneralSettingById);

router.post("/", protect, role(["super_admin", "admin"]), validateGeneralSetting, createGeneralSetting);
router.post("/lead-status", protect, role(["super_admin", "admin"]), attachCategory("lead_status"), validateGeneralSetting, createLeadStatus);
router.post("/product-type", protect, role(["super_admin", "admin"]), attachCategory("product_type"), validateGeneralSetting, createProductType);
router.post("/product-types", protect, role(["super_admin", "admin"]), attachCategory("product_type"), validateGeneralSetting, createProductType);
router.post("/industry-type", protect, role(["super_admin", "admin"]), attachCategory("industry_type"), validateGeneralSetting, createIndustryType);
router.post("/industry-types", protect, role(["super_admin", "admin"]), attachCategory("industry_type"), validateGeneralSetting, createIndustryType);
router.post("/type-of-buyer", protect, role(["super_admin", "admin"]), attachCategory("type_of_buyer"), validateGeneralSetting, createTypeOfBuyer);
router.post("/type-of-buyers", protect, role(["super_admin", "admin"]), attachCategory("type_of_buyer"), validateGeneralSetting, createTypeOfBuyer);

router.put("/:id", protect, role(["super_admin", "admin"]), validateGeneralSetting, updateGeneralSetting);
router.delete("/:id", protect, role(["super_admin", "admin"]), deleteGeneralSetting);

// ── Product-type router (/api/product-type) ───────────────────────────────────
// Separate mount point used by the frontend's product-type API calls.
// Returns flat arrays instead of paginated objects to match the frontend contract.
export const productTypeRouter = express.Router();

productTypeRouter.get("/", protect, productTypeHandlers.getAll);
productTypeRouter.post("/", protect, role(["super_admin", "admin"]), productTypeHandlers.create);
productTypeRouter.get("/:id", protect, productTypeHandlers.getById);
productTypeRouter.put("/:id", protect, role(["super_admin", "admin"]), productTypeHandlers.update);
productTypeRouter.delete("/:id", protect, role(["super_admin", "admin"]), productTypeHandlers.delete);

export default router;
