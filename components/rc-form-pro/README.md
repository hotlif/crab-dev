# @crab-dev/rc-form-pro

使用 DataType 共享编辑器，通过 fields 构建虚拟滚动表单。form 和 dataSource 可独立省略。

```tsx
const form = useFormPro<User>()
const dataSource = useFormDataSource(userApi)

return <FormPro fields={fields} form={form} dataSource={dataSource} />
```

通过 form 读写草稿、校验和提交。通过 dataSource 请求记录或直接保存。

[字段布局、异步加载、校验和提交](docs/index.mdx) · [设备维修派工](docs/demos/basic.demo.tsx) · [备件仓月末盘点](docs/demos/virtual.demo.tsx)

## 可运行示例

- [读取值](docs/demos/values.demo.tsx) · [异步字段](docs/demos/async-fields.demo.tsx) · [获取输入框与聚焦](docs/demos/editor.demo.tsx) · [修改和清空](docs/demos/patch.demo.tsx)
- [单项和整单校验](docs/demos/validation.demo.tsx) · [异步校验](docs/demos/async-validation.demo.tsx) · [管理错误](docs/demos/errors.demo.tsx)
- [布局](docs/demos/layout.demo.tsx) · [联动计算](docs/demos/linkage.demo.tsx) · [自定义编辑器](docs/demos/data-type.demo.tsx)
- [加载与提交](docs/demos/data-source.demo.tsx) · [离屏操作](docs/demos/offscreen.demo.tsx)
