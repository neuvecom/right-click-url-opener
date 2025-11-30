# アイコン画像準備ガイド

Chrome拡張機能には3つのサイズのアイコン画像が必要です。

## 必要なファイル

```
chrome-extension/icons/
├── icon16.png   (16x16px)
├── icon48.png   (48x48px)
└── icon128.png  (128x128px)
```

## 方法1: オンラインツールで作成（推奨・簡単）

### A. Favicon.io（無料）

1. https://favicon.io/ にアクセス
2. 以下のいずれかを選択:
   - **Text**: 文字からアイコン作成（例: "CP"）
   - **Image**: 画像からアイコン作成
   - **Emoji**: 絵文字からアイコン作成（例: 🔀）

3. デザインをカスタマイズ:
   - 背景色: `#1a73e8`（Chromeブルー）
   - 文字色: `#ffffff`（白）
   - フォント: お好みで

4. **Download** ボタンをクリック
5. ダウンロードしたZIPを解凍
6. 以下のファイルを `chrome-extension/icons/` にコピー:
   - `favicon-16x16.png` → `icon16.png`
   - `favicon-32x32.png` → リサイズして `icon48.png`
   - `android-chrome-192x192.png` → リサイズして `icon128.png`

### B. Canva（無料・高品質）

1. https://www.canva.com/ にアクセス
2. **Create a design** → カスタムサイズ `128 x 128px`
3. デザインを作成:
   - 背景: グラデーション（青〜紫）
   - アイコン: 🔀 または "CP" などのテキスト
   - エフェクト: 影、グロー効果など

4. **Download** → PNG形式
5. 同じデザインで `48x48px` と `16x16px` でも保存

### C. RealFaviconGenerator（自動生成）

1. https://realfavicongenerator.net/ にアクセス
2. **Select your Favicon image** で元画像をアップロード（512x512px以上推奨）
3. プレビューを確認してカスタマイズ
4. **Generate your Favicons and HTML code**
5. ダウンロードしたファイルから必要なサイズを抽出

## 方法2: macOS標準ツールで作成

### プレビュー.app を使用

1. **プレビュー.app**を起動
2. **ファイル** → **新規作成** → **空のイメージ**
3. サイズ設定: `128 x 128` ピクセル
4. 描画ツールで簡単なアイコンを作成:
   - 塗りつぶし: 青色
   - テキスト: "CP" など
5. **ファイル** → **書き出す** → PNG形式
6. 同様に `48x48` と `16x16` を作成

## 方法3: コマンドラインで作成（開発者向け）

### ImageMagick使用

**インストール**:
```bash
brew install imagemagick
```

**シンプルな単色アイコン作成**:
```bash
cd chrome-extension/icons/

# 青色の単色アイコン
convert -size 16x16 xc:#1a73e8 icon16.png
convert -size 48x48 xc:#1a73e8 icon48.png
convert -size 128x128 xc:#1a73e8 icon128.png
```

**グラデーションアイコン作成**:
```bash
# 青紫グラデーション
convert -size 128x128 gradient:#1a73e8-#764ba2 icon128.png
convert icon128.png -resize 48x48 icon48.png
convert icon128.png -resize 16x16 icon16.png
```

**テキスト入りアイコン作成**:
```bash
# "CP" の文字入りアイコン
convert -size 128x128 xc:#1a73e8 \
  -gravity center \
  -pointsize 60 \
  -fill white \
  -annotate +0+0 "CP" \
  icon128.png

convert icon128.png -resize 48x48 icon48.png
convert icon128.png -resize 16x16 icon16.png
```

**絵文字アイコン作成**:
```bash
# 絵文字 🔀 を使用（Appleカラー絵文字フォント）
convert -size 128x128 xc:transparent \
  -font "Apple Color Emoji" \
  -pointsize 100 \
  -gravity center \
  -annotate +0+0 "🔀" \
  icon128.png

convert icon128.png -resize 48x48 icon48.png
convert icon128.png -resize 16x16 icon16.png
```

## 方法4: Figma/Sketch で作成（デザイナー向け）

### Figma（無料・高機能）

1. https://www.figma.com/ でアカウント作成
2. 新規ファイル作成
3. フレーム追加: `128 x 128px`
4. デザイン作成:
   - 円形背景: グラデーション（#667eea → #764ba2）
   - アイコン: Feather Icons などから選択
   - テキスト: "Chrome Profile" など

5. エクスポート:
   - フレーム選択 → Export → PNG @ 1x, 2x, 3x
   - それぞれ 16px, 48px, 128px にリサイズ

## デザインのヒント

### 推奨カラースキーム

```
プライマリ: #1a73e8 (Chrome Blue)
セカンダリ: #764ba2 (Purple)
グラデーション: #667eea → #764ba2
背景: #ffffff (White)
テキスト: #202124 (Dark Gray)
```

### アイコンデザインのベストプラクティス

1. **シンプルさ**: 16x16pxでも認識できるシンプルなデザイン
2. **コントラスト**: 背景と前景の明確な区別
3. **一貫性**: すべてのサイズで統一感を保つ
4. **余白**: 端から2-3pxの余白を確保
5. **テーマ**: Chromeのデザインガイドラインに準拠

### 推奨アイコンモチーフ

- 🔀 分岐・切り替えアイコン
- 👤 プロファイル/ユーザーアイコン
- 🔄 リロード/切り替えアイコン
- "CP" テキスト（Chrome Profile）
- Chrome風の配色（青・赤・黄・緑）

## 簡易プレースホルダー（開発用）

開発・テスト用に、とりあえず動かしたい場合:

```bash
cd chrome-extension/icons/

# 単色青のプレースホルダー
convert -size 16x16 xc:#1a73e8 icon16.png
convert -size 48x48 xc:#1a73e8 icon48.png
convert -size 128x128 xc:#1a73e8 icon128.png
```

これで拡張機能は動作しますが、後で適切なアイコンに置き換えてください。

## 検証

アイコンが正しく配置されているか確認:

```bash
cd chrome-extension/icons/
ls -lh

# 以下が表示されること:
# icon16.png
# icon48.png
# icon128.png
```

ファイルサイズ確認:

```bash
file icon*.png
identify icon*.png

# 出力例:
# icon16.png: PNG image data, 16 x 16, 8-bit/color RGBA
# icon48.png: PNG image data, 48 x 48, 8-bit/color RGBA
# icon128.png: PNG image data, 128 x 128, 8-bit/color RGBA
```

## トラブルシューティング

### アイコンが表示されない

1. ファイル名を確認: `icon16.png`, `icon48.png`, `icon128.png`（大文字小文字も一致）
2. ファイルパスを確認: `chrome-extension/icons/` ディレクトリ内
3. PNG形式であることを確認
4. 拡張機能をリロード: `chrome://extensions/` で🔄ボタン

### アイコンがぼやける

- 各サイズで個別にエクスポート（単純リサイズではなく）
- PNG形式で保存（JPEG不可）
- 透明背景の場合は背景色を確認

## 参考リンク

- [Chrome Extension Icon Guidelines](https://developer.chrome.com/docs/webstore/images/)
- [Material Icons](https://fonts.google.com/icons)
- [Feather Icons](https://feathericons.com/)
- [Heroicons](https://heroicons.com/)
- [Flaticon](https://www.flaticon.com/)（要アトリビューション）
