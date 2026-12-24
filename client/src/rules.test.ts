import { emptyDraft, searchDrinks, validateDraft, type DrinkDraft } from "./rules";
import { latte } from "./test/helpers";

const valid: DrinkDraft = {
  ...emptyDraft,
  name: "Раф",
  description: "Со сливками",
  price: "7,50",
  coffeeType: "Арабика",
};

describe("правила формы", () => {
  it("принимает корректный напиток и цену с запятой", () => {
    expect(validateDraft(valid)).toEqual({});
  });

  it.each([
    ["price", "0"],
    ["price", "1000.01"],
    ["price", "4.555"],
    ["price", ""],
    ["volume", "2001"],
    ["volume", "2.5"],
    ["totalPortions", "0"],
    ["totalPortions", "1001"],
  ])("отклоняет %s = «%s»", (field, value) => {
    expect(Object.keys(validateDraft({ ...valid, [field]: value }))).toEqual([field]);
  });

  it("проверяет только поля выбранного типа", () => {
    expect(validateDraft({ ...valid, type: "cold", coffeeType: "", teaType: "" })).toEqual({});
    expect(Object.keys(validateDraft({ ...valid, type: "tea", brewingTime: "61" })).sort()).toEqual([
      "brewingTime",
      "teaType",
    ]);
  });
});

describe("поиск и сортировка", () => {
  const drinks = ["Эспрессо", "Чёрный чай", "латте", "Американо"].map((name, i) => ({
    ...latte,
    id: `d-${i}`,
    name,
  }));

  it("сортирует по названию без учёта регистра", () => {
    expect(searchDrinks(drinks, "").map((d) => d.name)).toEqual([
      "Американо",
      "латте",
      "Чёрный чай",
      "Эспрессо",
    ]);
  });

  it("ищет по части названия без учёта регистра", () => {
    expect(searchDrinks(drinks, " ЧАЙ ").map((d) => d.name)).toEqual(["Чёрный чай"]);
  });
});
