import { mount } from 'svelte';
import { getCurrentWindow } from '@tauri-apps/api/window';
import Cat from './Cat.svelte';
import Panel from './Panel.svelte';
mount(getCurrentWindow().label === 'cat' ? Cat : Panel, { target: document.body });
