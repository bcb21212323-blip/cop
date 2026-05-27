(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/explain-word', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word: 'hello' })
    });
    const text = await res.text();
    console.log('STATUS', res.status);
    console.log(text);
  } catch (err) {
    console.error('Fetch error:', err);
    process.exit(1);
  }
})();