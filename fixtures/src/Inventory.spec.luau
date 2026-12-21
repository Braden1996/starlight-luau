--!strict
local Inventory = require("./Inventory")
local Shape = require("./Shape")
local Harness = require("./harness/Harness")

return Harness.spec(function(t: Harness.T)
	t.test("new keeps the items in order", function()
		local inventory = Inventory.new(3, "a", "b")
		t.equal(inventory.items, { "a", "b" })
		t.equal(Inventory.first(inventory), "a")
	end)

	t.test("each stops when the visitor returns false", function()
		local inventory = Inventory.new(3, 1, 2, 3)
		local visited, finished = Inventory.each(inventory, function(item: number): boolean
			return item < 2
		end)
		t.equal(visited, 2)
		t.equal(finished, false)
	end)

	t.test("place records a shape at a point", function()
		local placement = Inventory.place(Shape.square(1), 4, 5)
		t.equal(placement.at, { x = 4, y = 5 })
	end)

	t.test("stamp leaves the original item unchanged", function()
		local item = { name = "key" }
		t.equal(Inventory.stamp(item, 42), { name = "key", stamp = 42 })
		t.equal(item, { name = "key" })
	end)

	t.test("split returns multiple values and accepts a custom separator", function()
		local first, second = Inventory.split("key,torch")
		t.equal(first, "key")
		t.equal(second, "torch")
		t.equal({ Inventory.split("a|b|c", "|") }, { "a", "b", "c" })
	end)

	t.test("describe formats an entry for a label or a list", function()
		t.equal(Inventory.describe(42, "short"), "42")
		t.equal(Inventory.describe(42, "long"), "entry: 42")
	end)
end)
