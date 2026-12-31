# Sokakların Hafızası — Web / 2,5D Prototip

Memo arabaya biner, 2000'ler İstanbul atmosferinde yarışa gider. Kazaya yaklaşırken oyuncu kontrolü hikâyeye devreder; kaza grafik gösterilmeden kesilir ve Memo bugünkü hâliyle uyanır.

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

- `E`: arabaya bin
- `W` / `↑`: hızlan
- `S` / `↓`: fren yap
- `A` `D` / `←` `→`: direksiyon
- `R`: başa dön

Dokunmatik ekranlarda gaz, fren ve direksiyon düğmeleri de kullanılır.

## Prototip Kapsamı

- Memo'nun arabaya binmesi ve kısa sürüş bölümü
- Mesafe eşiğinde hikâyenin devreye girmesi
- Kontrol kaybı, anı geçişleri ve kazanın kesilmesi
- Memo'nun hafızasız şekilde bugüne uyanması

Çocukluk sahneleri ve diğer tasarımlar süreç içinde eklenecektir.

## Test

```bash
npm test
```
