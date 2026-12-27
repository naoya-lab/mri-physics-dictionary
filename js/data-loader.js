async function loadDictionary() {
  const read = async path => {
    const r = await fetch("./" + path, {cache:"no-cache"});
    if (!r.ok) throw Error(path + ": " + r.status);
    return r.json();
  };
  const manifest = await read("data/manifest.json");
  const parts = await Promise.all(manifest.files.map(read));
  return parts.flat().sort((a,b)=>Number(a.id.slice(4))-Number(b.id.slice(4)));
}
