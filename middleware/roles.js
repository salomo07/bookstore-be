module.exports = function(requiredRole) {
    return (req, res, next) => {
      if (!req.user) return res.status(401).json({
        success: false,
        error: 'Unauthorized, you need a session'
      });
      if (req.user.role !== requiredRole) return res.status(403).json({
        success: false,
        error: 'Forbidden, you have not access here'
      });
      next();
    };
};