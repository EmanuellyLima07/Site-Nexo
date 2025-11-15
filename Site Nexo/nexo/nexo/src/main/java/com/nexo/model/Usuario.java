package com.nexo.model;

import jakarta.persistence.*;

@Entity
@Table(name = "usuarios")

public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nome;
    private String email;
    private String senha;
    private String nicho;

    public Usuario() {
    }

    public Usuario(String nome, String email, String senha, String nicho) {
        this.nome = nome;
        this.email = email;
        this.senha = senha;
        this.nicho = nicho;
    }

    public Long getId() {return id;}

    public String getNome() {return nome;}
    public void setNome(String nome) {this.nome = nome;}

    public String getEmail() {return email;}
    public void setEmail(String email) {this.email=email;}

    public String getSenha() {return senha;}
    public void setSenha(String senha) {this.senha=senha;}

    public String getNicho() {return nicho;}
    public void setNicho(String nicho) {this.nicho=nicho;}

}

