# Lean 形式化證明學習筆記：我看懂了什麼？為何那樣就算證明完畢？

這份筆記記錄了我透過 `lean-minilib` 與陳鍾誠老師（cccbook2026）系列教材學習 **Lean 4** 的核心理解。對資工背景的學習者來說，Lean 最震撼的地方在於：**數學證明不再是寫在紙上給人看「說服力」的散文，而是一段通過型別檢查（Type Checking）的程式碼。**

---

## 一、 我看懂了 Lean 證明的本質：命題即型別，證明即程式

在傳統數學裡，我們先寫下假設，再透過自然語言與「顯然」、「同理」推導出結論；但在 Lean 的**依值型別論（Dependent Type Theory）**與 **Curry–Howard 對應（Curry–Howard Correspondence）** 架構下，整個世界被統一成程式語言的概念：

| 傳統數學 / 邏輯概念 | Lean 4 中的程式對應 | 直覺理解 |
| :--- | :--- | :--- |
| **命題（Proposition）** | **型別（Type, `Prop`）** | 就像 `Int` 或 `String`，命題是一個「規格」或「容器」。 |
| **定理的證明（Proof）** | **該型別的實例（Term / Value）** | 只要你能造出一個符合該型別的值，就代表該命題成立。 |
| **永假命題（`False`）** | **空型別（Empty Type）** | 沒有任何建構子（Constructor）的型別，永遠造不出實體。 |
| **蘊含（`P → Q`）** | **函數型別（Function `P → Q`）** | 一個接收「`P` 的證明」並回傳「`Q` 的證明」的函數。 |
| **且（`P ∧ Q`）** | **積型別（Product / `And P Q`）** | 一個同時裝著 `P` 的證明與 `Q` 的證明的 Pair（`⟨hp, hq⟩`）。 |
| **或（`P ∨ Q`）** | **和型別（Sum / `Or P Q`）** | 帶有標籤的 Union，要嘛是 `Or.inl hp`，要嘛是 `Or.inr hq`。 |
| **全稱量詞（`∀ x : α, P x`）** | **依值函數型別（Dependent Function）** | 輸入任意 `x : α`，回傳型別隨 `x` 變化的證明 `P x`。 |
| **存在量詞（`∃ x : α, P x`）** | **依值對型別（Dependent Pair）** | 拿出一個具體見證者 `w`，搭配 `P w` 的證明（`⟨w, hw⟩`）。 |

### 實際程式碼對照（從 `minilib` 邏輯基礎看起）

```lean
-- 聲明一個定理，本質上就是「宣告一個函數簽章」
-- P → Q → P ∧ Q 是一個型別（命題）
theorem and_intro_example (P Q : Prop) (hp : P) (hq : Q) : P ∧ Q := by
  -- 進入 tactic 模式，目標是構造出一個型別為 `P ∧ Q` 的值
  constructor   -- 把目標拆解成兩個子目標：先造 P，再造 Q
  · exact hp    -- 用已知的 hp 填滿第一個洞
  · exact hq    -- 用已知的 hq 填滿第二個洞
```

如果不用 `by`（Tactic 策略模式），這段證明在底層其實就是一行純粹的 Lambda 函數 / 建構子呼叫：

```lean
theorem and_intro_term (P Q : Prop) (hp : P) (hq : Q) : P ∧ Q :=
  And.intro hp hq
```

---

## 二、 為何 Lean 說「No goals」就算證明完畢？

剛接觸 Lean 時，最常有的疑問是：**「我只是用 `intro`、`apply`、`rw` 把畫面右邊的 Infoview 清空，為什麼這樣就代表數學定理百分之百成立？」**

這背後由三個嚴格的工程與邏輯機制保證：

### 1. 證明過程其實是在「填滿型別的洞（Goal = Hole）」
當我們寫 `theorem foo : T := by ...` 時，編譯器要求你交出一個型別為 `T` 的表達式（Term）。
* 在 Tactic 模式下，畫面上顯示的每一個 **Goal**，都是底層程式語法樹裡尚未填寫的 **佔位符（Metavariable / Hole）**。
* 每執行一條指令（如 `intro h`、`apply thm`、`rw [eq]`），本質上都是套用一條自然演繹（Natural Deduction）的推論規則，把原本的大洞替換成更小的洞。
* 當所有子目標都被 `exact`、`rfl` 或 `simp` 填滿，畫面顯示 **`No goals`** 時，代表整棵語法樹已經沒有任何未定部分，完整組裝出了一個合法的 Term。

### 2. LCF 架構與「極小可信核心（Trusted Kernel）」
為了防止程式 Bug 或人為作弊導致「假定理被當成真」，Lean 採用了經典的 **LCF（Logic for Computable Functions）** 設計哲學：
* **寫證明的人（或 AI）不可信**：無論你在外面用了多花俏的自動化工具（如 `simp`、`aesop`、甚至 LLM 生成的證明策略），這些工具都不具備「直接宣布定理成立」的權力。它們只能負責幫忙組裝底層的 Proof Term。
* **只有 Kernel 說了算**：組裝完成後，整個 Proof Term 會被送進 Lean 最底層、由極精簡的 C++ 程式碼寫成的 **Type Checker（可信核心）**。
* **機械化逐行驗算**：Kernel 只做一件事——根據**依值型別論（CIC）**的公理與推論規則，從最基礎的定義出發，逐步檢查這個 Term 的型別是否嚴格等於你宣稱的命題型別。只要通過型別檢查且沒有使用 `sorry` 或額外公理，這個證明在邏輯上就是無懈可擊的。

### 3. 邏輯一致性（Logical Consistency）把關
為什麼不能寫一個無窮遞迴函數（死循環）來偽造任何型別的回傳值，進而證明 `False`？
* 在一般程式語言（如 Python、C++）中，我們可以寫 `def loop() -> False: return loop()` 來騙過型別系統。
* 但在 Lean 中，所有遞迴函數都必須通過**終止性檢查（Termination Checker）**，所有歸納型別都必須滿足**嚴格正性（Strict Positivity）**。這保證了每個項（Term）都能在有限步內化簡完畢，使得空型別 `False` 永遠無法被建構出來，確保了整個系統不會產生矛盾。

---

## 三、 這套機制對學習數學與 AI 證明的意義

理解了「證明即程式、檢查即型別驗證」之後，就能看懂參考資料中貫穿的兩條主線：

1. **對人類學習者（《用 Lean 學數學》）**：
   紙本證明常靠「直覺跳躍」蒙混過關，但編譯器不會放過任何一個未處理的邊界條件或隱含假設。當程式碼編譯通過、沒有任何紅色波浪線與 `sorry` 警告時，你就確信自己的邏輯鏈條沒有任何漏洞。
2. **對 AI 自動定理證明（《用 Lean 學 AI 數學證明》）**：
   大型語言模型（LLM）單獨寫自然語言證明容易產生「幻覺」（看起來很有道理，其實步驟有誤）。但將 Lean 作為環境後，Lean Kernel 變成了一個**零幻覺、絕對客觀的獎勵函數（Verifier / RLVR）**——AI 只要能讓 Lean 編譯器回傳 `No goals`，就代表它真正攻克了這道數學題。

---

## 四、 參考資料

1. **lean-minilib**：[https://github.com/ccc-lean/lean-minilib/](https://github.com/ccc-lean/lean-minilib/)
2. **lean-minilib 線上書（Logic 章節）**：[https://ccc-lean.github.io/lean-minilib-books/book/html/Logic.html](https://ccc-lean.github.io/lean-minilib-books/book/html/Logic.html)
3. **用 Lean 學 AI 數學證明**：[Lean 與 AI 數學證明：從形式化基礎到 AI 攻克數學難題](https://cccbook.github.io/cccbook2026/%E9%9B%BB%E8%85%A6/%E6%95%B8%E5%AD%B8/%E7%94%A8Lean%E5%AD%B8AI%E6%95%B8%E5%AD%B8%E8%AD%89%E6%98%8E/)
4. **用 Lean 學數學**：[用 Lean 學數學：把證明當程式寫](https://cccbook.github.io/cccbook2026/%E9%9B%BB%E8%85%A6/%E6%95%B8%E5%AD%B8/%E7%94%A8Lean%E5%AD%B8%E6%95%B8%E5%AD%B8/)
