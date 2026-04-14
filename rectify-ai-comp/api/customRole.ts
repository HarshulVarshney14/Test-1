import axiosClient from "./axiosClient";
const customRolePath = "api10/api/custom-roles";
// GET roles for a specific user
export const getCustomRoles = () => {
  return axiosClient.get(customRolePath);
};

// ADD a new custom role
export const addCustomRole = (customRole) => {
  return axiosClient.post(customRolePath, { ...customRole });
};

// UPDATE a custom role
export const updateCustomRole = (customRole) => {
  return axiosClient.put(customRolePath + `/${customRole._id}`, {
    ...customRole,
  });
};
// DELETE a custom role
export const deleteCustomRole = (id) => {
  return axiosClient.delete(customRolePath + `/${id}`);
};
