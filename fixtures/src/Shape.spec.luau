--!strict
local Shape = require("./Shape")
local Harness = require("./harness/Harness")

return Harness.spec(function(t: Harness.T)
	t.test("circle and square build tagged tables", function()
		t.equal(Shape.circle(2), { kind = "Circle", radius = 2 })
		t.equal(Shape.square(3), { kind = "Square", side = 3 })
	end)

	t.test("area of a square is its side squared", function()
		t.equal(Shape.area(Shape.square(3)), 9)
	end)

	t.test("area of a circle uses pi", function()
		t.equal(Shape.area(Shape.circle(1)), math.pi)
	end)

	t.test("kind returns the tag of each shape", function()
		t.equal(Shape.kind(Shape.circle(2)), "Circle")
		t.equal(Shape.kind(Shape.square(3)), "Square")
	end)
end)
