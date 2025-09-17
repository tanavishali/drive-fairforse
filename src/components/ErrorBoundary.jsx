// src/components/ErrorBoundary.jsx
import React from "react";
export default class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error){ return { error }; }
  componentDidCatch(e,i){ console.error(e,i); }
  render(){ return this.state.error
    ? <div style={{padding:16,color:"#b91c1c"}}>{String(this.state.error)}</div>
    : this.props.children; }
}
