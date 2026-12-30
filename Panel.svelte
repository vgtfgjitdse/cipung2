<script>
  import { onMount } from 'svelte';
  import { load, save, nextDaily } from './store.js';
  let list = $state(load());
  let text = $state(''), type = $state('once'), when = $state(''), at = $state('12:00'), every = $state(60), error = $state('');

  onMount(() => { const t = setInterval(() => (list = load()), 1000); return () => clearInterval(t); });

  function put(r) { save([...load(), { id: crypto.randomUUID(), ...r }]); list = load(); }
  function add() {
    const next = type === 'once' ? new Date(when).getTime() : type === 'daily' ? nextDaily(at || '12:00') : Date.now() + every * 60000;
    if (!text.trim()) return (error = 'Isi dulu pengingatnya.');
    if (!(next > Date.now()) || (type === 'daily' && !at) || (type === 'interval' && !(every >= 1))) return (error = 'Pilih waktu yang belum lewat (jeda minimal 1 menit).');
    put({ text: text.trim(), type, at, every, next });
    text = ''; error = '';
  }
  const remove = (id) => { save(load().filter((r) => r.id !== id)); list = load(); };
  const fmt = (t) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
</script>

<main>
  <h1>Pengingat Cipung</h1>
  <input placeholder="Mis. minum air" maxlength="80" bind:value={text} />
  <select bind:value={type}>
    <option value="once">Sekali</option><option value="daily">Tiap hari</option><option value="interval">Berulang tiap sekian menit</option>
  </select>
  {#if type === 'once'}<input type="datetime-local" bind:value={when} />
  {:else if type === 'daily'}<input type="time" bind:value={at} />
  {:else}<input type="number" min="1" bind:value={every} aria-label="Jeda dalam menit" />{/if}
  <button onclick={add}>Simpan pengingat</button>
  <button class="soft" onclick={() => put({ text: 'Tes meong!', type: 'once', next: Date.now() + 3000 })}>Tes dalam 3 detik</button>
  <p role="alert">{error}</p>
  <ul>
    {#each list as r (r.id)}
      <li><span><b>{r.text}</b><br />{fmt(r.snooze ?? r.next)}</span><button class="soft" onclick={() => remove(r.id)}>Hapus</button></li>
    {:else}<li>Belum ada pengingat. Tambah satu di atas.</li>{/each}
  </ul>
</main>

<style>
  :global(body) { margin: 0; background: #fffdfc; color: #4a3336; font: 14px 'Segoe UI', sans-serif; }
  main { display: grid; gap: 8px; padding: 18px; }
  h1 { margin: 0 0 6px; font-size: 22px; }
  input, select, button { font: inherit; color: inherit; padding: 8px 10px; border-radius: 10px; border: 1px solid #e9a7ad; background: white; }
  button { background: #ffdfe0; cursor: pointer; }
  .soft { background: white; }
  p { margin: 0; color: #a8323f; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 10px 0; border-top: 1px solid #f3dcde; overflow-wrap: anywhere; }
</style>
