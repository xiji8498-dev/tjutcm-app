/** 阶段 0 的显式边界：未实现的模块不能伪装成同步或保存成功。 */
export class NotImplementedError extends Error {
  constructor(module: string) {
    super(`${module} 尚未实现`);
    this.name = 'NotImplementedError';
  }
}
