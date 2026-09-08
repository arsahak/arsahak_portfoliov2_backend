// Legacy import aliases. Canonical account-management naming is Client.
export {
  listClients as listCustomers,
  getClient as getCustomer,
  createClient as createCustomer,
  updateClient as updateCustomer,
  deleteClient as deleteCustomer,
} from "./client.controller";
