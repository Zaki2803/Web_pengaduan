export const isSuperAdmin = (req, res, next) => {
    if (req.user.role !== 'superadmin') {
        return res.status(403).json({ message: 'Akses ditolak, hanya superadmin' });
    }
    next();
};

export const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
        return res.status(403).json({ message: 'Akses ditolak, hanya admin/superadmin' });
    }
    next();
};

export const isUser = (req, res, next) => {
    if (!['user', 'admin', 'superadmin'].includes(req.user.role)) {
        return res.status(403).json({ message: 'Akses ditolak' });
    }
    next();
};
