# Bir Zamanlar — Oynanabilir Dikey Dilim

Word tasarım dokümanındaki **Bir Zamanlar** oyununa göre Arda’nın gece yarışı, kaza, hastaneye dönüş, Çınarlı Mahallesi’ne geliş, internet kafe anısı ve flashback zincirini içeren tarayıcı prototipi.

Tam oyun hedefi dokümanda olduğu gibi **Godot 4 / 3D**dir. Bu repo, hikâye ve oynanış bağlantılarını hızlı test etmek için tarayıcı tabanlı bir dikey dilim içerir.

## Tek dosya ile çevrimdışı oynama

`bir-zamanlar.html` dosyasını indir ve tarayıcıda aç. Node.js, kurulum veya internet bağlantısı gerekmez.

Bu dosya kaynak dosyalardan üretilir:

```bash
npm run build:standalone
```

## Çalıştırma

Node.js 22 veya üzeri yeterlidir; harici bağımlılık yoktur.

```bash
npm start
```

Ardından `http://localhost:8080` adresini açın. Farklı bir port için:

```bash
PORT=8081 npm start
```

## Kontroller

- `W` / `↑`: gaz
- `S` / `↓`: fren
- `A` `D` / `←` `→`: direksiyon
- `R`: başa dön
- Sürüş dışındaki sahnelerde ekrandaki eylem düğmeleri kullanılır.

Dokunmatik ekranlarda gaz, fren ve direksiyon düğmeleri de kullanılır.

## Dikey Dilim Akışı

1. Arda’nın gece yarışı ve kaza açılışı
2. Hastanede doktorla konuşma ve ilk fotoğraf
3. Çınarlı Mahallesi’nde keşif
4. İnternet kafede Nermin Hanım’la konuşma
5. Eski CD ile tetiklenen flashback
6. Arkadaşını takıma çağırma kararı ve bugüne dönüş

## Test

```bash
npm test
```

Tasarım kararlarının ve Word dokümanındaki bölümlerle prototip bağlantılarının özeti `DESIGN.md` dosyasındadır.
