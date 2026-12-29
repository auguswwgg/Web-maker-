--!strict
-- Revisa el código secreto sin guardarlo: aquí solo está su huella
local function por(a: number, b: number): number -- multiplicación de 32 bits
	local bajo = bit32.band(b, 0xffff)
	return bit32.band(bit32.band(a * bajo % 4294967296, 0xffffffff) + bit32.lshift(bit32.band(a * bit32.rshift(b, 16) % 65536, 0xffff), 16), 0xffffffff)
end
return function(t: string): boolean
	local s = {}
	for ch in string.gmatch(string.upper(t), "[A-Z0-9]") do table.insert(s, string.byte(ch)) end
	if #s ~= 16 then return false end
	local a, b = 0x9e3779b9, 0x6a09e667
	for k = 0, 3999 do
		for _, c in s do
			a = por(bit32.bxor(a, c, k), 2654435761)
			a = bit32.bxor(a, bit32.rshift(a, 15))
			b = por(bit32.bxor(bit32.band(b + a, 0xffffffff), c), 1597334677)
			b = bit32.bxor(b, bit32.rshift(b, 13))
		end
	end
	return string.format("%08x%08x", a, b) == "beabe7f4baf7302d"
end
