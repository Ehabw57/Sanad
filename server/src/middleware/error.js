export function notFound(_req, res) {
  res.status(404).json({ message: "المسار غير موجود" });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  console.error(err);
  res.status(500).json({ message: "حدث خطأ في الخادم" });
}
