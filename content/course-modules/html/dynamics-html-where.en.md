Most of the Dynamics 365 interface is built by configuration. You write HTML yourself in four places:

| Where | What it looks like |
| --- | --- |
| **HTML web resource** | a whole page in a frame on a form or in a window |
| **PCF control** | a component that draws a field or a list in a `<div>` |
| **Power Pages** | a public site: HTML + Liquid |
| **Email templates** | letters with inline styles |

## An HTML web resource

It's an ordinary page, stored in Dataverse and opened in an `<iframe>`. So:

- it needs a full skeleton: doctype, `lang`, `title`;
- files are connected by **relative** paths. The name of a web resource may have slashes: `new_/pages/panel.html` and `new_/css/panel.css`. Then from the page it's `../css/panel.css`;
- the context of the organization comes from `ClientGlobalContext.js.aspx`, if the page is opened by itself;
- the page gets the record through the `data` parameter: `?data=id%3D42`.

```html
<link rel="stylesheet" href="../css/panel.css">
<script src="../js/panel.js" defer></script>
```

In a form script the frame's window is found with `getContentWindow()`:

```js
const control = formContext.getControl("WebResource_panel");
control.getContentWindow().then((w) => w.init(Xrm, formContext));
```

Show a web resource in a window with `Xrm.Navigation.navigateTo({ pageType: "webresource", webresourceName: "new_/pages/panel.html" }, { target: 2 })`.

## Rules

- Don't change the markup of the form itself (`parent.document`): it's unsupported, and an update will break it.
- Values from records are put out through `textContent`: a customer's name may contain `<script>`.
- Users work with the keyboard and in many languages: labels, `lang`, RTL.

## PCF

The platform gives the control a `<div>`, and you create everything inside it. The name of the field is in `context.mode.label`: give it to your `<input>` as `aria-label`.
