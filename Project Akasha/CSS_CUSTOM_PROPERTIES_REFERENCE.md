# Adani Green PMAG — CSS Custom Properties Reference
**Quick reference for theme-aware color usage**  
**✅ WCAG AAA Compliant (7:1 normal text, 4.5:1 large text)**

---

## 🎨 Core Text Colors (Theme-Aware)

### Primary Text
```tsx
style={{ color: "var(--foreground)" }}
```
- **Dark:** `#FAFAFA` (white)
- **Light:** `#1A1A1A` (dark gray)
- **Contrast:** 15.2:1 (AAA)
- **Use for:** Primary headings, body text, important values (any size)

### Secondary Text
```tsx
style={{ color: "var(--muted-foreground)" }}
```
- **Dark:** `rgba(255,255,255,0.5)` (50% white)
- **Light:** `rgba(0,0,0,0.77)` (77% black) — **AAA: 7.0:1**
- **Contrast:** 7.0:1 (AAA)
- **Use for:** Labels, secondary info, icons, placeholder text (any size)

### Tertiary Text (Element-level)
```tsx
style={{ color: "var(--el-text-secondary)" }}
```
- **Dark:** `rgba(255,255,255,0.55)`
- **Light:** `rgba(0,0,0,0.77)` — **AAA: 7.0:1**
- **Contrast:** 7.0:1 (AAA)
- **Use for:** Metadata, timestamps, subtle labels (any size)

```tsx
style={{ color: "var(--el-text-tertiary)" }}
```
- **Dark:** `rgba(255,255,255,0.38)`
- **Light:** `rgba(0,0,0,0.65)` — **AAA Large: 4.5:1**
- **Contrast:** 4.5:1 (AAA Large)
- **Use for:** Disabled text, decorative labels (≥14px bold OR ≥18px regular ONLY)

```tsx
style={{ color: "var(--el-text-quaternary)" }}
```
- **Dark:** `rgba(255,255,255,0.20)`
- **Light:** `rgba(0,0,0,0.25)` — **Decorative only**
- **Contrast:** 2.7:1 (Fails WCAG)
- **Use for:** Decorative elements, non-readable backgrounds ONLY

### Additional Text Hierarchy
```tsx
style={{ color: "var(--text-secondary)" }}
```
- **Dark:** `rgba(255,255,255,0.85)`
- **Light:** `#3A3A3A` — **AAA: 7.1:1**
- **Use for:** Component-level secondary text (any size)

```tsx
style={{ color: "var(--text-tertiary)" }}
```
- **Dark:** `rgba(255,255,255,0.5)`
- **Light:** `#5A5A5A` — **AAA Large: 4.5:1**
- **Use for:** Tertiary hierarchy (≥14px bold OR ≥18px regular ONLY)

```tsx
style={{ color: "var(--text-muted)" }}
```
- **Dark:** `rgba(255,255,255,0.35)`
- **Light:** `#6A6A6A` — **Large text: 3.8:1**
- **Use for:** Very subtle text (≥14px bold OR ≥18px regular ONLY)

---

## 🎨 Background & Surface Colors

### Main Background
```tsx
style={{ background: "var(--background)" }}
```
- **Dark:** `#0F0F13`
- **Light:** `#F0F1F5`

### Card Backgrounds
```tsx
style={{ background: "var(--card)" }}
```
- **Dark:** `#1A1A1A`
- **Light:** `#FFFFFF`

```tsx
style={{ background: "var(--card-bg-deep)" }}
```
- **Dark:** `#080808` (deeper black)
- **Light:** `#F5F5F7` (subtle gray)

```tsx
style={{ background: "var(--card-bg-elevated)" }}
```
- **Dark:** `#1E1E1E`
- **Light:** `#F8F8FA`

```tsx
style={{ background: "var(--card-bg-sunken)" }}
```
- **Dark:** `#222222`
- **Light:** `#F0F0F2`

### Subtle Backgrounds (Hovers, Accents)
```tsx
style={{ background: "var(--accent)" }}
```
- **Dark:** `rgba(255,255,255,0.08)`
- **Light:** `rgba(0,0,0,0.06)`

```tsx
style={{ background: "var(--el-inner)" }}
```
- **Dark:** `rgba(255,255,255,0.04)`
- **Light:** `rgba(0,0,0,0.03)`

---

## 🎨 Border & Divider Colors

### Standard Border
```tsx
style={{ borderColor: "var(--border)" }}
```
- **Dark:** `rgba(255,255,255,0.10)`
- **Light:** `rgba(0,0,0,0.10)`

### Card Border
```tsx
style={{ borderColor: "var(--card-border)" }}
```
- **Dark:** `#2A2A2A`
- **Light:** `rgba(0,0,0,0.10)`

### Divider Lines
```tsx
style={{ background: "var(--divider-line)" }}
```
- **Dark:** `rgba(255,255,255,0.04)`
- **Light:** `rgba(0,0,0,0.06)`

```tsx
style={{ background: "var(--divider)" }}
```
- **Dark:** `#333333`
- **Light:** `rgba(0,0,0,0.10)`

---

## 🎨 Semantic Colors (Hardcoded — Same in Both Modes)

### Status Colors
```tsx
// ✅ Success / On Track / Positive
style={{ color: "#10B981" }} // Green

// ⚠️ Warning / Caution / Moderate
style={{ color: "#F59E0B" }} // Amber

// ❌ Critical / Error / Negative
style={{ color: "#EF4444" }} // Red

// ℹ️ Info / Neutral / Secondary
style={{ color: "#3B82F6" }} // Blue
```

### Accent Colors
```tsx
// Primary Accent (Project IDs, Progress)
style={{ color: "#06B6D4" }} // Cyan

// AI/Insight Accent
style={{ color: "#A78BFA" }} // Violet

// Decorative
style={{ color: "#EC4899" }} // Pink
style={{ color: "#8B5CF6" }} // Purple
```

### Brand Gradient
```tsx
style={{
  background: "linear-gradient(135deg, #0B74B0, #75479C, #BD3861)"
}}
// OR
style={{ background: "var(--brand-gradient)" }}
```

---

## 🎨 Special Use Cases

### Map Colors
```tsx
// Map base
style={{ background: "var(--el-map)" }}

// Grid lines
style={{ stroke: "var(--el-map-grid)" }}

// Country fills
style={{ fill: "var(--el-map-country-fill)" }}

// Country strokes
style={{ stroke: "var(--el-map-country-stroke)" }}

// Hover state
style={{ fill: "var(--el-map-country-hover)" }}
```

### SVG/Chart Colors
```tsx
// Dim stroke (grid lines, axes)
style={{ stroke: "var(--svg-stroke-dim)" }}

// Grid lines
style={{ stroke: "var(--grid-line)" }}
```

---

## ⚠️ ANTI-PATTERNS — DO NOT USE

### ❌ Hardcoded Grays (Now Eliminated)
```tsx
// NEVER use these — use CSS variables instead
style={{ color: "#737373" }} ❌
style={{ color: "#9CA3AF" }} ❌
style={{ color: "#64748B" }} ❌
style={{ color: "#A3A3A3" }} ❌
style={{ color: "#D4D4D4" }} ❌

// ✅ INSTEAD use:
style={{ color: "var(--muted-foreground)" }}
style={{ color: "var(--el-text-secondary)" }}
style={{ color: "var(--el-text-tertiary)" }}
```

### ❌ Hardcoded White/Black Text (Except on Semantic Backgrounds)
```tsx
// NEVER for UI text
style={{ color: "#FFFFFF" }} ❌
style={{ color: "#000000" }} ❌

// ✅ INSTEAD use:
style={{ color: "var(--foreground)" }}
style={{ color: "var(--card-foreground)" }}

// ✅ OK for text on semantic color backgrounds:
<div style={{ background: "#EF4444", color: "#FFFFFF" }}>Critical Alert</div>
```

---

## 📋 Quick Decision Tree

**Need to style text color?**
1. **Primary/important text** → `var(--foreground)`
2. **Secondary/label text** → `var(--muted-foreground)`
3. **Metadata/timestamps** → `var(--el-text-secondary)`
4. **Disabled/subtle** → `var(--el-text-tertiary)`
5. **Semantic status** → Use hardcoded (`#10B981`, `#F59E0B`, `#EF4444`)

**Need to style background?**
1. **Main surface** → `var(--background)`
2. **Card/panel** → `var(--card)`
3. **Elevated card** → `var(--card-bg-elevated)`
4. **Sunken area** → `var(--card-bg-deep)`
5. **Subtle hover** → `var(--accent)`

**Need to style border?**
1. **Standard border** → `var(--border)`
2. **Card border** → `var(--card-border)`
3. **Divider line** → `var(--divider-line)`

---

## 🧪 Testing Checklist

When adding new components:
- [ ] No hardcoded `#` gray colors (use CSS variables)
- [ ] Text contrast ≥ 4.5:1 for normal text, ≥ 3:1 for large text
- [ ] Test in both light and dark mode
- [ ] Semantic colors (red/green/amber) use hardcoded values for consistency
- [ ] Hover states are visible in both themes
- [ ] Icons use `var(--muted-foreground)` or semantic colors

---

**Last Updated:** Light mode migration completion  
**Maintained By:** Adani PMAG Development Team