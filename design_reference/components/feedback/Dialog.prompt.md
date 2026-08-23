Modal on a dark-green scrim; pass Buttons via `actions`.

```jsx
<Dialog open={open} title="Move $120?" onClose={close} actions={<><Button variant="secondary" onClick={close}>Not now</Button><Button onClick={confirm}>Make the move</Button></>}>
  This moves $120 from checking to the vacation fund.
</Dialog>
```