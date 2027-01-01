
export async function getDashboardStats(req, res) {
  try {
    const Role = req.db.model('Role');
    const User = req.db.model('User');

    // Fetch roles and calculate user statistics
    const [
      roles,
      totalUsers,
      activeUsers,
      disabledUsers,
      usersByRole,
    ] = await Promise.all([
      Role.find()
        .select('name isSystem createdAt')
        .sort({ createdAt: -1 })
        .lean(),

      User.countDocuments(),

      User.countDocuments({ status: 'active' }),

      User.countDocuments({ status: 'disabled' }),

      User.aggregate([
        {
          $group: {
            _id: '$roleId',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Map user counts to their corresponding roles
    const roleUserCounts = new Map(
      usersByRole.map((item) => [
        item._id.toString(),
        item.count,
      ])
    );

    const formattedRoles = roles.map((role) => ({
      id: role._id,
      name: role.name,
      isSystem: role.isSystem,
      users: roleUserCounts.get(role._id.toString()) || 0,
      createdAt: role.createdAt,
    }));

    return res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalRoles: roles.length,
          systemRoles: roles.filter((r) => r.isSystem).length,
          customRoles: roles.filter((r) => !r.isSystem).length,
          totalUsers,
          activeUsers,
          disabledUsers,
        },
        usersByRole: formattedRoles.map((role) => ({
          name: role.name,
          users: role.users,
        })),
        recentRoles: formattedRoles.slice(0, 5),
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
    });
  }
}
