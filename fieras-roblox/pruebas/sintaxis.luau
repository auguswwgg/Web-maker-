local fs, luau = require("@lune/fs"), require("@lune/luau")
for _, d in { "comun", "servidor", "cliente" } do for _, a in fs.readDir("src/" .. d) do local ok, e = pcall(luau.compile, fs.readFile("src/" .. d .. "/" .. a)) print(d .. "/" .. a, ok and "bien" or e) end end
