const { isValidEmail } = require("../utils/constants");

const pseudoUserCheckMiddleware = (req, res, next) => {
  const candidateEmail =
    req.headers["x-user-email"] || req.body?.userEmail || req.query?.userEmail;

  if (!candidateEmail) {
    const warning = "Demo user email not provided. Continuing without strict auth.";
    res.locals.userWarning = warning;
    res.setHeader("x-demo-warning", warning);
    return next();
  }

  if (!isValidEmail(candidateEmail)) {
    const warning = "Demo user email format looks invalid, but the request was allowed.";
    res.locals.userWarning = warning;
    res.setHeader("x-demo-warning", warning);
    return next();
  }

  res.locals.demoUserEmail = candidateEmail.trim().toLowerCase();
  next();
};

module.exports = pseudoUserCheckMiddleware;
