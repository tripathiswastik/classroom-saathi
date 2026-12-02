const PUBLIC_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/src/app.js', 'src/app.js'],
  ['/src/curriculumBank.js', 'src/curriculumBank.js'],
  ['/src/fractionTutor.js', 'src/fractionTutor.js'],
  ['/src/reactBits.js', 'src/reactBits.js'],
  ['/src/speechAdapter.js', 'src/speechAdapter.js'],
  ['/src/workflowHelpers.js', 'src/workflowHelpers.js']
]);

export function getPublicAsset(pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  return PUBLIC_FILES.get(decodedPath) || null;
}
