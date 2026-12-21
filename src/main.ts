import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import 'flag-icons/css/flag-icons.min.css';

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
