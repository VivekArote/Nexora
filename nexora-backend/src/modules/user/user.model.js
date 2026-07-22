// Re-export the canonical User model from the auth module.
// Having two separate mongoose schemas for the same "User" collection
// caused the model registered first (without the `username` field) to
// shadow the correct one, breaking auth queries.
export { default } from "../auth/user.model.js";
