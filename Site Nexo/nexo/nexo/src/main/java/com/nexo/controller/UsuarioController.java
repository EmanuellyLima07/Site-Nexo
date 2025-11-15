package com.nexo.controller;

import com.nexo.model.Usuario;
import com.nexo.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/usuarios")
@CrossOrigin(origins = "*")

public class UsuarioController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @GetMapping
    public List<Usuario> listarUsuarios(){
        return usuarioRepository.findAll();
    }

    @PostMapping("/cadastro")
    public String cadastrar(@RequestBody Usuario usuario){
        Usuario existente = usuarioRepository.findByEmail(usuario.getEmail());
        if (existente != null) {
            return "E-mail já cadastrado!";
        }

        usuarioRepository.save(usuario);
        return "Usuário cadastrado com sucesso!";
    }

    @PostMapping("/login")
    public String login(@RequestBody Usuario usuario) {
        Usuario existente = usuarioRepository.findByEmail(usuario.getEmail());
        if (existente != null && existente.getSenha().equals(usuario.getSenha())) {
            return "Login realizado com sucesso!";
        } else {
            return "Credenciais inválidos.";
        }

    }
}
