export function getHealth(req, res) {
  res.status(200).json({
    success: true,
    data: {
      status: "OK",
      message: "Mini Content Engine is running",
      timestamp: new Date().toISOString(),
    },
  });
}

export function assignmentHealth(req, res) {
  res.status(200).json({
    status: "OK",
    message: "Mini Content Engine is running",
    timestamp: new Date().toISOString(),
  });
}
