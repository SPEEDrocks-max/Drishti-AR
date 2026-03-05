export default function logger(req, res, next) {
  req.requestTime = new Date();
  next();
}

