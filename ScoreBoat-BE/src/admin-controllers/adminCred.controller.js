import adminCredService from "../admin-services/adminCred.service.js";

const updateAdminProfile = async (req, res, next) => {
  try {
    const adminId = req.user._id || req.user.id;
    const { username, password } = req.body;

    const updatedAdmin = await adminCredService.updateAdminProfile({
      adminId,
      username,
      password,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        username: updatedAdmin.username,
        email: updatedAdmin.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default { updateAdminProfile };
