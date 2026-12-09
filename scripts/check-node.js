const major = Number(process.versions.node.split('.')[0]);
const minor = Number(process.versions.node.split('.')[1] || 0);
if (major < 20 || (major === 20 && minor < 19)) {
  console.error(
    `R2 Manager 需要 Node 20.19+（当前 ${process.versions.node}）。请执行 nvm use 22 或安装 Node 22 LTS。`
  );
  process.exit(1);
}
